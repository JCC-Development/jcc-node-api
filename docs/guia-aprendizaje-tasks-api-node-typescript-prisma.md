# Guía de aprendizaje: Tasks API con Node.js, TypeScript y Prisma

## Índice

- [Objetivo y contexto](#objetivo-y-contexto)
- [Conceptos fundamentales](#conceptos-fundamentales)
  - [¿Qué significa usar módulos en Node.js?](#qué-significa-usar-módulos-en-nodejs)
  - [¿Por qué `DATABASE_URL` es una URL larga?](#por-qué-database_url-es-una-url-larga)
  - [¿Se usa realmente `schema.prisma`?](#se-usa-realmente-schemaprisma)
- [Arquitectura de la API](#arquitectura-de-la-api)
- [Flujo de arranque](#flujo-de-arranque)
- [Flujo de una solicitud](#flujo-de-una-solicitud)
- [Endpoints y uso desde Postman](#endpoints-y-uso-desde-postman)
- [Configuración local y despliegue](#configuración-local-y-despliegue)
- [Decisiones sobre ORM y mantenibilidad](#decisiones-sobre-orm-y-mantenibilidad)
- [Errores y diagnóstico](#errores-y-diagnóstico)
- [Pruebas y estado confirmado](#pruebas-y-estado-confirmado)
- [Seguridad y buenas prácticas](#seguridad-y-buenas-prácticas)
- [Continuidad del proyecto](#continuidad-del-proyecto)
- [Referencias oficiales](#referencias-oficiales)

## Objetivo y contexto

Esta guía explica una API REST para administrar tareas, implementada con Node.js, Express, TypeScript y Prisma ORM contra una base MariaDB compatible con el conector MySQL de Prisma. Reúne conceptos de arquitectura, configuración de TypeScript, conexión a la base, autenticación, endpoints y las verificaciones realizadas.

El proyecto utiliza Node.js `v22.23.5`, npm `10.9.9` y la base local MariaDB `10.11.16`. El paquete declara Prisma `^6.19.0`; la generación observada produjo Prisma Client `6.19.3`. La versión local observada con `npx tsc --version` fue TypeScript `5.9.3`. El editor mostró una advertencia relacionada con la obsolescencia de `moduleResolution: "node"` en TypeScript 6.

El código vigente y la documentación por archivo están disponibles en [el índice de documentación del proyecto](./README.md).

## Conceptos fundamentales

### ¿Qué significa usar módulos en Node.js?

JavaScript tiene dos formatos de módulos que suelen encontrarse en Node:

- **CommonJS (CJS):** usa `require()` y `module.exports`; históricamente es el formato predeterminado de Node.
- **ECMAScript Modules (ESM):** usa `import` y `export`, el estándar moderno del lenguaje.

Hay que separar dos cosas: la sintaxis escrita en TypeScript y el formato que Node ejecuta después de compilar. El código de la API usa `import`/`export`, pero eso por sí solo no obliga a que Node ejecute la salida como ESM.

La configuración actual de [`tsconfig.json`](../tsconfig.json) usa `module: "Node16"` y `moduleResolution: "Node16"`. El [`package.json`](../package.json) no tiene `"type": "module"`. Bajo el modo Node16, TypeScript determina el formato de cada archivo por el contexto del paquete; al no haber `"type": "module"`, la salida `.js` del proyecto se trata como CommonJS. Por eso `node dist/index.js` puede ejecutar el build sin que el paquete esté declarado como ESM.

#### ¿Por qué se cambió `moduleResolution: "node"`?

La opción antigua `"node"` equivale al modo de resolución `node10`, que TypeScript está retirando gradualmente. El editor recomendó migrar a una opción moderna. Se cambió **tanto** `module` como `moduleResolution` a `"Node16"` porque los modos de resolución `Node16`/`NodeNext` deben corresponder al modo de módulos.

El cambio de resolución no exige declarar `"type": "module"`. Mantener el paquete como CommonJS evita una conversión ESM incompleta: con `"type": "module"` habría que revisar la salida y los imports relativos, que actualmente no incluyen extensiones `.js`, además de ajustar el modo de ejecución de desarrollo con `ts-node`.

La configuración vigente se documenta también en [`docs/tsconfig.md`](./tsconfig.md).

### ¿Por qué `DATABASE_URL` es una URL larga?

Prisma representa la conexión usando una URL con esta estructura:

```text
mysql://USUARIO:CONTRASENA@HOST:PUERTO/BASE_DE_DATOS
```

Laravel suele presentar los mismos elementos en variables separadas, por ejemplo `DB_HOST`, `DB_DATABASE`, `DB_USERNAME` y `DB_PASSWORD`. Prisma agrupa esos componentes en una sola URL porque su datasource espera ese formato. No es una consulta SQL: es la dirección y credenciales que el cliente utiliza para conectarse.

En el entorno local de este proyecto se configura el usuario `root`, `localhost`, el puerto `3306` y la base `joanbaag_api_express_db`. El valor de `.env` no se copia en esta guía. La contraseña local está vacía; por eso una URL con contraseña vacía puede omitir el segmento `:CONTRASENA`. En producción se recomienda crear un usuario dedicado con permisos mínimos, no conectar como `root`.

Si una contraseña contiene caracteres reservados de URL, como `@`, `:` o `/`, debe codificarse antes de incluirla en `DATABASE_URL`.

La variable se define en `.env` y la referencia el datasource de [`prisma/schema.prisma`](../prisma/schema.prisma). La configuración segura de muestra está en [`.env.example`](../.env.example); no debe confundirse esa plantilla con las credenciales locales reales.

### ¿Se usa realmente `schema.prisma`?

**Sí.** El esquema es parte activa del flujo, no documentación decorativa:

1. El bloque `datasource` declara `provider = "mysql"` y obtiene la conexión con `env("DATABASE_URL")`.
2. Los modelos `User` y `Task`, sus campos, relaciones y enums describen la estructura que Prisma conoce.
3. `npx prisma generate` usa ese esquema para generar `@prisma/client`.
4. Los repositorios llaman a `prisma.user` y `prisma.task`; el health check hace una consulta usando Prisma.
5. Se ejecutó `npm run prisma:push`, que sincronizó el esquema con la base existente y creó las tablas `users` y `tasks`.

MariaDB habla el protocolo MySQL que usa el proveedor `mysql` de Prisma. El nombre del proveedor no significa que la base local tenga que ser Oracle MySQL.

`prisma db push` sincroniza el modelo con la base, pero no crea un historial de migraciones. El proyecto también declara `prisma:migrate` para flujos de desarrollo con migraciones. Una vez desplegada la aplicación, el servidor no crea tablas automáticamente al arrancar: la base debe estar preparada previamente.

## Arquitectura de la API

La aplicación separa responsabilidades por capas:

| Capa | Responsabilidad |
|---|---|
| `src/index.ts` | Conectar la base, iniciar el listener HTTP y cerrar recursos al terminar. |
| `src/app.ts` | Crear Express, instalar middleware común y montar rutas. |
| `src/routes/` | Declarar métodos HTTP, autenticación y validación de entradas. |
| `src/controllers/` | Adaptar solicitudes/respuestas HTTP y delegar la operación. |
| `src/services/` | Aplicar reglas de negocio y seguridad a nivel de aplicación. |
| `src/models/` | Encapsular consultas de persistencia con Prisma. |
| `src/domain/` | Describir DTOs, payloads y tipos de respuestas. |
| `src/middlewares/` | Autenticación, validación y manejo común de errores. |
| `src/database/` | Crear y compartir el cliente Prisma. |

El flujo general es:

```mermaid
flowchart TD
    A[Cliente HTTP] --> B[Express: Helmet, CORS, Morgan y parsers]
    B --> C[/api: validación X-API-Key]
    C --> D{Ruta}
    D -->|Auth| E[Validación de campos y controlador]
    D -->|Tasks| F[JWT y validación de campos]
    E --> G[Servicio de autenticación]
    F --> H[Controlador y servicio de tareas]
    G --> I[Repositorio de usuarios]
    H --> J[Repositorio de tareas]
    I --> K[Prisma Client]
    J --> K
    K --> L[(MariaDB / MySQL)]
    E --> M[Respuesta JSON]
    H --> M
    K -. error .-> N[Middleware global de errores]
```

El diagrama representa la arquitectura implementada. `public/index.html` existe como archivo, pero Express no lo monta con `express.static`; no forma parte del flujo actual de solicitudes API.

## Flujo de arranque

### Desarrollo

El comando `npm run dev` ejecuta el script `"dev": "nodemon src/index.ts"` del paquete. Nodemon reinicia el proceso ante cambios; `ts-node` permite ejecutar TypeScript sin compilar previamente.

[`src/index.ts`](../src/index.ts) ejecuta estos pasos:

1. Importa la aplicación Express, configuración y cliente Prisma.
2. Espera `connectDB()`.
3. Solo si la conexión se establece, llama a `app.listen(config.port)`.
4. Ante `SIGINT` o `SIGTERM`, deja de aceptar solicitudes, espera al cierre del servidor y desconecta Prisma.
5. Si el arranque falla, registra el error y establece un código de salida distinto de cero.

### Producción o cPanel

`npm run build` está configurado para ejecutar `prisma generate` y luego `tsc`. La salida se coloca bajo `dist/`; `npm start` ejecuta `node dist/index.js`. Para un hosting compartido, el archivo de entrada configurado en Node.js Selector/Passenger debe apuntar a la salida compilada, y el entorno de producción debe proporcionar sus propias variables.

El paquete y sus scripts se describen en [`docs/package.md`](./package.md). No se confirmó el despliegue real en cPanel durante esta práctica.

## Flujo de una solicitud

1. `src/app.ts` aplica Helmet, CORS, Morgan y parsers de cuerpos.
2. El parser JSON acepta como máximo `100kb`; el límite reduce el tamaño de payloads y el consumo de memoria. El parser URL-encoded también limita a `100kb` y usa `extended: false` para datos de formulario simples.
3. La solicitud `/api/...` llega al router raíz. Antes de cualquier endpoint, se exige `X-API-Key`.
4. Las rutas `/api/tasks` requieren además `Authorization: Bearer <JWT>`. El middleware verifica firma y expiración y asigna `{ id, email }` a `req.user`.
5. `express-validator` verifica los parámetros y el cuerpo; `fieldsValidate` detiene solicitudes inválidas con HTTP 400.
6. El controlador toma el usuario autenticado y los datos validados; el servicio aplica reglas y llama al repositorio.
7. El repositorio consulta Prisma Client. En tareas, las operaciones incluyen el `userId` autenticado para que un usuario no pueda leer, modificar o eliminar la tarea de otro.
8. Las respuestas de éxito usan `{ ok: true, message, data }`. Las excepciones se envían a `errorHandler`, que produce `{ ok: false, message, errors }`.

## Endpoints y uso desde Postman

Base local:

```text
http://localhost:4000/api
```

Todas las rutas bajo `/api` requieren el header `X-API-Key`, cuyo valor debe ser el configurado en el `.env` local. Las rutas protegidas requieren además el header `Authorization: Bearer <token>`.

| Método | Ruta | Requisitos | Función |
|---|---|---|---|
| `GET` | `/health` | API Key | Comprueba API y conexión a base mediante `SELECT 1`. |
| `POST` | `/auth/register` | API Key | Crea usuario, guarda contraseña con hash y devuelve usuario público + JWT. |
| `POST` | `/auth/login` | API Key | Comprueba credenciales y devuelve usuario público + JWT. |
| `GET` | `/auth/renew` | API Key + JWT | Emite un token nuevo para el usuario autenticado. |
| `GET` | `/tasks` | API Key + JWT | Lista tareas propias; acepta `status` y `priority` como filtros. |
| `GET` | `/tasks/:id` | API Key + JWT | Obtiene una tarea propia por id. |
| `POST` | `/tasks` | API Key + JWT | Crea una tarea asociada al usuario del token. |
| `PUT` | `/tasks/:id` | API Key + JWT | Actualiza campos de una tarea propia. |
| `PATCH` | `/tasks/:id/status` | API Key + JWT | Cambia rápidamente el estado. |
| `DELETE` | `/tasks/:id` | API Key + JWT | Elimina una tarea propia. |

### Secuencia de prueba

1. Ejecuta `npm run dev`.
2. En Postman crea `GET http://localhost:4000/api/health` y agrega `X-API-Key`.
3. Registra un usuario con `POST /auth/register`, `Content-Type: application/json` y este cuerpo:

```json
{
  "name": "Joan",
  "email": "joan@example.test",
  "password": "una-clave-de-ejemplo"
}
```

4. Si ya hay un usuario, inicia sesión con `POST /auth/login` y las credenciales de prueba. Copia `data.token` de la respuesta.
5. En solicitudes protegidas agrega `Authorization: Bearer <token>`.
6. Crea una tarea con `POST /tasks`:

```json
{
  "title": "Preparar proyecto",
  "description": "Revisar endpoints",
  "priority": "HIGH",
  "dueDate": "2026-12-10T12:00:00.000Z"
}
```

7. Lista o filtra tareas con `GET /tasks?status=PENDING&priority=HIGH`.

Los enums aceptados por la API son `PENDING`, `IN_PROGRESS`, `COMPLETED` y `LOW`, `MEDIUM`, `HIGH`. El campo de vencimiento se llama `dueDate` en los DTOs HTTP, aunque la columna SQL se mapea a `due_date`.

## Configuración local y despliegue

1. Instala dependencias con `npm install` o, para reproducir exactamente el lockfile, `npm ci`.
2. Copia `.env.example` a `.env` y configura puerto, API Key, secreto JWT y `DATABASE_URL` del entorno.
3. Genera el cliente: `npm run prisma:generate`.
4. Si se está creando/sincronizando el esquema, usa el flujo apropiado: `npm run prisma:push` para sincronización directa o `npm run prisma:migrate` para migraciones de desarrollo.
5. Ejecuta `npm run dev` para desarrollo o `npm run build` y después `npm start` para ejecutar la salida compilada.

No se debe copiar un `.env` local al repositorio ni reutilizar las claves de ejemplo en producción. `.gitignore` excluye `.env`, `node_modules/` y `dist/`.

## Decisiones sobre ORM y mantenibilidad

### ¿La arquitectura permite cambiar fácilmente de Prisma a otro ORM?

La división por repositorios hace que el cambio sea **más localizado que si hubiera consultas Prisma dentro de cada controlador**, pero la implementación aún no es independiente del ORM:

- [`src/models/task.repository.ts`](../src/models/task.repository.ts) y [`src/models/user.repository.ts`](../src/models/user.repository.ts) usan Prisma Client directamente.
- [`src/domain/task.interface.ts`](../src/domain/task.interface.ts) y [`src/domain/user.interface.ts`](../src/domain/user.interface.ts) importan tipos generados por Prisma.
- Los servicios y el controlador de tareas también usan tipos/enums de Prisma.
- [`src/middlewares/errorHandler.ts`](../src/middlewares/errorHandler.ts) interpreta códigos específicos de Prisma.
- El health check de [`src/routes/index.ts`](../src/routes/index.ts) ejecuta una consulta directa con Prisma.

Por eso cambiar de ORM exigiría reemplazar repositorios, tipos acoplados, traducción de errores, health check, cliente y estrategia de migraciones. Las rutas y respuestas pueden mantenerse en buena parte, pero no se garantiza un reemplazo de un solo archivo.

Para facilitarlo en el futuro se podrían definir contratos propios de repositorio, tipos de dominio independientes del ORM, adaptadores concretos para Prisma y traducción de errores del ORM dentro del adaptador. Sería una mejora de diseño futura, no una característica ya implementada.

## Errores y diagnóstico

### Obsolescencia de `moduleResolution: "node"`

El editor marcó `"node"` en rojo y sugirió que el modo `node10` estaba obsoleto. Se reemplazó el par de opciones por `"module": "Node16"` y `"moduleResolution": "Node16"`, manteniendo el paquete sin `"type": "module"`. El chequeo `npx tsc --noEmit` pasó con la configuración nueva.

### Error `EPERM` al generar Prisma Client

Después del cambio de configuración, un `npm run build` falló en `prisma generate` con `EPERM: operation not permitted, rename ... query_engine-windows.dll.node.tmp ... query_engine-windows.dll.node`. Se observaron procesos Node de desarrollo activos en el entorno. El bloqueo por uso concurrente del archivo fue la explicación probable; no fue un diagnóstico de error de tipos. Al cerrar el proceso del servidor de desarrollo, un `npx tsc --noEmit` pasó. No se volvió a ejecutar el build completo después de ese cierre; por tanto, el build integral con regeneración de Prisma queda pendiente de confirmación.

### Puerto ocupado

En una prueba adicional se intentó iniciar otro proceso compilado en el puerto `4000`, cuando ya existía un listener. Node respondió `EADDRINUSE`. Al detener los procesos de prueba, el puerto quedó libre. La causa fue ejecutar dos instancias a la vez, no una ruta defectuosa de Express.

### Vulnerabilidades detectadas por npm

La instalación informó seis advisories (dos moderadas y cuatro altas). El `npm audit --omit=dev` también reportó advisories asociados a dependencias transitivas de la herramienta Prisma, incluyendo `deepmerge-ts` y `effect`; la corrección sugerida por npm implicaba una actualización mayor de Prisma. No se aplicó `npm audit fix --force` porque habría cambiado versiones mayores fuera del alcance de la configuración solicitada. Es una tarea de seguridad pendiente de revisar con compatibilidad y pruebas.

## Pruebas y estado confirmado

Se ejecutaron pruebas HTTP contra la API compilada antes del cambio de `tsconfig` y contra el servidor de desarrollo:

- Health check: clave ausente devuelve `401`, clave incorrecta `403` y clave correcta confirma conexión a la base.
- Registro, validación de campos, login correcto y credenciales inválidas.
- Email duplicado devuelve `409`; el usuario de respuesta no incluye contraseña.
- Crear, listar con filtro, actualizar, cambiar estado y eliminar tareas.
- Un segundo usuario no puede leer la tarea del primero; se devuelve `404`.
- Renovación de JWT y respuesta `400` ante JSON malformado.
- Script `npm run dev` levantó el servicio y el health check respondió correctamente.
- Prisma sincronizó las tablas `users` y `tasks`; al finalizar las pruebas, el conteo de usuarios y tareas de prueba quedó en cero.
- Con la configuración `Node16`, `npx tsc --noEmit` terminó correctamente.

El `npm run build` completo con el nuevo modo de módulos tuvo el fallo `EPERM` durante `prisma generate`; no debe declararse como validado en ese estado.

## Seguridad y buenas prácticas

- Mantén secretos y contraseñas fuera de Markdown, repositorios y capturas compartidas.
- No uses credenciales de ejemplo ni el usuario `root` en producción.
- Utiliza HTTPS en despliegue para proteger headers y tokens durante el transporte.
- Los JWT expiran en dos horas; el secreto debe ser aleatorio, privado y específico del entorno.
- El API Key es una protección adicional de acceso al servicio; no reemplaza la autenticación individual por JWT.
- La configuración actual de CORS usa valores predeterminados y no restringe explícitamente los orígenes; para producción conviene definir la política adecuada al cliente web.
- Las consultas de datos están encapsuladas en Prisma, que genera consultas parametrizadas. Evita construir SQL dinámico con entradas sin validar.
- No ejecutes `npm audit fix --force` automáticamente: revisa primero la actualización mayor, las notas de migración y el build/tests.

## Continuidad del proyecto

| Área | Estado | Evidencia / siguiente comprobación |
|---|---|---|
| API REST y autenticación dual | Validado en pruebas locales | Smoke tests incluyeron API Key, JWT y control de propiedad de tareas. |
| Esquema Prisma y tablas locales | Validado | `prisma db push` sincronizó `users` y `tasks`; los datos de pruebas se limpiaron. |
| Cambio a resolución TypeScript Node16 | Validado por chequeo de tipos | `npx tsc --noEmit` pasó; editor mostró la advertencia original con `node`. |
| Build integral tras el cambio Node16 | Pendiente de validación | Repetir `npm run build` cuando no haya procesos Node usando Prisma Engine. |
| Auditoría de dependencias | Pendiente | Revisar advisories y actualización segura de Prisma sin `--force` ciego. |
| Despliegue cPanel/Passenger | Pendiente de validación | No se realizó un despliegue real durante esta práctica. |
| Sustitución futura de ORM | No implementado | Requeriría desacoplar tipos, repositorios y errores Prisma. |

## Referencias oficiales

- [TypeScript: Modules Reference — Node16 y NodeNext](https://www.typescriptlang.org/docs/handbook/modules/reference.html#node16-nodenext)
- [Node.js: paquete y campo `type`](https://nodejs.org/api/packages.html#type)
- [Prisma: Connection URLs](https://www.prisma.io/docs/orm/reference/connection-urls)
- [Prisma: Prisma Schema](https://www.prisma.io/docs/orm/prisma-schema/overview)
- [Prisma: `db push` y prototipado del esquema](https://www.prisma.io/docs/orm/prisma-migrate/workflows/prototyping-your-schema)
- [Prisma: consultas con Prisma Client](https://www.prisma.io/docs/orm/prisma-client/queries)
