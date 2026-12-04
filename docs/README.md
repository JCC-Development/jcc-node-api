# Documentación de Tasks API

Esta documentación describe la arquitectura, los archivos y el flujo de ejecución de Tasks API. Cada página corresponde a un archivo del proyecto; los enlaces internos siguen la estructura original para que puedas navegar desde una responsabilidad hasta sus dependencias.

## Flujo de arranque

Al ejecutar `npm run dev`, el script declarado en [`package.json`](./package.md) invoca `nodemon src/index.ts`. Nodemon observa el archivo TypeScript y usa `ts-node` para ejecutar la entrada de desarrollo. [`src/index.ts`](./src/index.md) carga la configuración, solicita la conexión de Prisma a través de [`src/database/prisma.ts`](./src/database/prisma.md), importa la aplicación Express definida en [`src/app.ts`](./src/app.md) y, cuando la conexión está lista, comienza a escuchar en el puerto configurado.

El archivo de aplicación instala las protecciones y parsers globales, monta las rutas de [`src/routes/index.ts`](./src/routes/index.md) bajo `/api` y registra el manejo de errores. Las rutas aplican la API Key y delegan autenticación o tareas a sus controladores; los controladores llaman a servicios, que aplican las reglas de negocio y consultan los repositorios Prisma.

Para producción, `npm run build` genera Prisma Client y compila `src/` a `dist/`; `npm start` ejecuta `dist/index.js`. La configuración de compilación está descrita en [`tsconfig.json`](./tsconfig.md).

## Índice

### Archivos raíz y configuración

- [`package.json`](./package.md) — scripts y dependencias de ejecución/desarrollo.
- [`package-lock.json`](./package-lock.md) — bloqueo reproducible de versiones instaladas.
- [`tsconfig.json`](./tsconfig.md) — opciones de compilación y tipado TypeScript.
- [`.env`](./.env.md) — variables locales; los valores sensibles no se reproducen aquí.
- [`.env.example`](./.env.example.md) — plantilla de variables para configurar otro entorno.
- [`.gitignore`](./.gitignore.md) — archivos y directorios excluidos del control de versiones.
- [`prisma/schema.prisma`](./prisma/schema.md) — modelos, enums, relación y cliente generado.
- [`public/index.html`](./public/index.md) — página HTML estática incluida en el proyecto.

### Entrada, aplicación y configuración

- [`src/index.ts`](./src/index.md) — conexión inicial, servidor y apagado ordenado.
- [`src/app.ts`](./src/app.md) — configuración global de Express.
- [`src/config/config.ts`](./src/config/config.md) — lectura y validación de configuración.
- [`src/database/prisma.ts`](./src/database/prisma.md) — cliente Prisma compartido y conexión.

### Dominio

- [`src/domain/api.interface.ts`](./src/domain/api.interface.md) — formas de respuesta HTTP.
- [`src/domain/auth.interface.ts`](./src/domain/auth.interface.md) — DTOs de autenticación.
- [`src/domain/task.interface.ts`](./src/domain/task.interface.md) — DTOs, filtros y tipos de tarea.
- [`src/domain/user.interface.ts`](./src/domain/user.interface.md) — usuario público y payload JWT tipado.

### Helpers y middlewares

- [`src/helpers/asyncHandler.ts`](./src/helpers/asyncHandler.md) — propagación de errores de controladores asíncronos.
- [`src/helpers/jwt.ts`](./src/helpers/jwt.md) — creación y validación de tokens JWT.
- [`src/middlewares/apiKeyValidate.ts`](./src/middlewares/apiKeyValidate.md) — protección de rutas con `X-API-Key`.
- [`src/middlewares/jwtValidate.ts`](./src/middlewares/jwtValidate.md) — autenticación Bearer y asignación de `req.user`.
- [`src/middlewares/fieldsValidate.ts`](./src/middlewares/fieldsValidate.md) — respuesta común para errores de validación.
- [`src/middlewares/errorHandler.ts`](./src/middlewares/errorHandler.md) — `AppError` y respuesta global de errores.

### Rutas y controladores

- [`src/routes/index.ts`](./src/routes/index.md) — API Key global, health check y montaje de rutas.
- [`src/routes/auth.routes.ts`](./src/routes/auth.routes.md) — endpoints de registro, login y renovación.
- [`src/routes/task.routes.ts`](./src/routes/task.routes.md) — endpoints, autenticación y validación de tareas.
- [`src/controllers/auth.controller.ts`](./src/controllers/auth.controller.md) — adaptación HTTP de operaciones de autenticación.
- [`src/controllers/task.controller.ts`](./src/controllers/task.controller.md) — adaptación HTTP de operaciones de tareas.

### Servicios y persistencia

- [`src/services/auth.service.ts`](./src/services/auth.service.md) — registro, login, hash y renovación JWT.
- [`src/services/task.service.ts`](./src/services/task.service.md) — reglas de negocio y pertenencia de tareas.
- [`src/models/user.repository.ts`](./src/models/user.repository.md) — acceso Prisma a usuarios.
- [`src/models/task.repository.ts`](./src/models/task.repository.md) — acceso Prisma a tareas.

## Flujo de una solicitud

1. Express aplica los middlewares globales de [`src/app.ts`](./src/app.md).
2. [`src/routes/index.ts`](./src/routes/index.md) verifica `X-API-Key` antes de aceptar cualquier endpoint `/api`.
3. Las rutas de tareas añaden JWT y validación específica; las rutas de autenticación validan los campos requeridos.
4. Los controladores transforman la solicitud HTTP en llamadas a los servicios.
5. Los servicios ejecutan reglas de negocio y consultan los repositorios.
6. Los repositorios usan Prisma Client y los modelos declarados en [`prisma/schema.prisma`](./prisma/schema.md).
7. El controlador devuelve una respuesta JSON; cualquier excepción no controlada se propaga al middleware global.
