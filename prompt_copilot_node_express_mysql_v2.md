Actúa como un Arquitecto Backend Senior especializado en Node.js, Express, TypeScript, Prisma ORM y MySQL. Necesito que crees desde cero un proyecto completo de API REST para gestión de tareas ("Tasks API"), construido con **TypeScript estricto** y **Prisma ORM**, listo para compilarse (`npm run build`) y desplegarse en un hosting compartido (cPanel con Node.js Selector y MySQL/phpMyAdmin).

### 1. Stack Tecnológico y Dependencias

Genera el `package.json` con los scripts:

* `"dev": "nodemon src/index.ts"`
* `"build": "npx prisma generate && tsc"`
* `"start": "node dist/index.js"`
* `"prisma:generate": "npx prisma generate"`
* `"prisma:migrate": "npx prisma migrate dev"`
* `"prisma:push": "npx prisma db push"`

* **dependencies:** `express`, `@prisma/client`, `dotenv`, `cors`, `helmet`, `morgan`, `bcryptjs`, `jsonwebtoken`, `express-validator`
* **devDependencies:** `prisma`, `typescript`, `ts-node`, `nodemon`, `@types/node`, `@types/express`, `@types/cors`, `@types/morgan`, `@types/bcryptjs`, `@types/jsonwebtoken`

### 2. Configuración de TypeScript (`tsconfig.json`)

Configura `tsconfig.json` con:

* `"target": "ES2022"`, `"module": "commonjs"`, `"rootDir": "./src"`, `"outDir": "./dist"`
* `"strict": true`, `"esModuleInterop": true`, `"forceConsistentCasingInFileNames": true`, `"skipLibCheck": true`, `"resolveJsonModule": true`
* Excluye `node_modules`, `dist` y `prisma`.

### 3. Arquitectura y Estructura de Carpetas

Mantén una arquitectura limpia por capas (Config, Database/Prisma, Domain/Interfaces, Middlewares, Helpers, Repositories/Models, Services, Controllers, Routes) separando `src/app.ts` (instancia de Express) de `src/index.ts` (levantamiento del servidor, cuya salida compilada `dist/index.js` servirá como archivo de inicio en cPanel/Passenger):

```text
├── prisma/
│   └── schema.prisma
├── public/
│   └── index.html
├── src/
│   ├── config/
│   │   └── config.ts
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   └── task.controller.ts
│   ├── database/
│   │   └── prisma.ts
│   ├── domain/
│   │   ├── auth.interface.ts
│   │   ├── task.interface.ts
│   │   └── user.interface.ts
│   ├── helpers/
│   │   ├── asyncHandler.ts
│   │   └── jwt.ts
│   ├── middlewares/
│   │   ├── apiKeyValidate.ts
│   │   ├── errorHandler.ts
│   │   ├── fieldsValidate.ts
│   │   └── jwtValidate.ts
│   ├── models/
│   │   ├── task.repository.ts
│   │   └── user.repository.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   ├── index.ts
│   │   └── task.routes.ts
│   ├── services/
│   │   ├── auth.service.ts
│   │   └── task.service.ts
│   ├── app.ts
│   └── index.ts
├── .env.example
├── .gitignore
├── package.json
└── tsconfig.json
```

### 4. Base de Datos MySQL con Prisma (`prisma/schema.prisma` y `src/database/prisma.ts`)

* Configura `prisma/schema.prisma` con `provider = "mysql"`, `url = env("DATABASE_URL")` y define `binaryTargets = ["native", "debian-openssl-1.1.x", "debian-openssl-3.0.x", "rhel-openssl-1.0.x"]` dentro del bloque `generator client` para garantizar compatibilidad con servidores Linux de hosting compartido (cPanel/CloudLinux).
* Define los modelos en `schema.prisma`:
  * **`User` (`@@map("users")`):** `id` (`Int @id @default(autoincrement())`), `name` (`String @db.VarChar(100)`), `email` (`String @unique @db.VarChar(150)`), `password` (`String @db.VarChar(255)`), `tasks` (`Task[]`), `createdAt` (`DateTime @default(now()) @map("created_at")`), `updatedAt` (`DateTime @updatedAt @map("updated_at")`).
  * **`Task` (`@@map("tasks")`):** `id` (`Int @id @default(autoincrement())`), `userId` (`Int @map("user_id")`), `title` (`String @db.VarChar(150)`), `description` (`String? @db.Text`), `status` (`TaskStatus @default(PENDING)`), `priority` (`TaskPriority @default(MEDIUM)`), `dueDate` (`DateTime? @map("due_date")`), `user` (`User @relation(fields: [userId], references: [id], onDelete: Cascade)`), `createdAt` (`DateTime @default(now()) @map("created_at")`), `updatedAt` (`DateTime @updatedAt @map("updated_at")`).
  * **`enum TaskStatus`:** `PENDING`, `IN_PROGRESS`, `COMPLETED`.
  * **`enum TaskPriority`:** `LOW`, `MEDIUM`, `HIGH`.
* En `src/database/prisma.ts`, implementa el patrón **Singleton** de `PrismaClient` para evitar saturar el límite de conexiones del hosting compartido durante el desarrollo o reinicios, exportando tanto `prisma` como una función `connectDB()` que ejecute `prisma.$connect()`.
* En `src/models/` (`user.repository.ts` y `task.repository.ts`), encapsula todas las operaciones de lectura y escritura usando `prisma.user` y `prisma.task` con los tipos generados por `@prisma/client` (evitando exponer el campo `password` mediante `select` o `omit`).

### 5. Tipado en `src/domain/` y Seguridad Dual (`X-API-Key` + `JWT`)

* **`src/domain/`:** Define interfaces y DTOs claros (`CreateUserDto`, `LoginDto`, `CreateTaskDto`, `UpdateTaskDto`, `TaskFilters`, `IJwtPayload`, `ApiResponse<T>`) apoyándote en los tipos generados por Prisma, y extiende el tipo `Request` de Express para que `req.user` esté fuertemente tipado con `{ id: number; email: string }`.
* **`apiKeyValidate.ts`:** Verifica que todas las rutas bajo `/api` incluyan el header `X-API-Key` y coincida con `config.apiKey`. Si falta o es inválida, responde `401 Unauthorized` o `403 Forbidden`.
* **`jwtValidate.ts`:** Verifica el header `Authorization: Bearer <token>`, decodifica el JWT con `SECRET_JWT_SEED` e inyecta `{ id, email }` en `req.user`.
* **`fieldsValidate.ts`:** Procesa `validationResult(req)` de `express-validator` y devuelve `400 Bad Request` con el detalle de errores.
* **`errorHandler.ts`:** Crea una clase personalizada `AppError` (con `statusCode` y `message`) y un middleware global de errores que capture excepciones asíncronas, maneje errores conocidos de Prisma (`Prisma.PrismaClientKnownRequestError`, como `P2002` para duplicados o `P2025` para registros no encontrados) y devuelva respuestas JSON uniformes (`{ ok: false, message, errors }`).

### 6. Endpoints de la API REST

Todas las respuestas exitosas deben respetar el tipo `ApiResponse<T>` (`{ ok: true, message: string, data: T }`):

* `GET /api/health` -> Verifica estado del servidor y conexión a MySQL mediante `prisma.$queryRaw\`SELECT 1\`` (requiere `X-API-Key`).
* **Auth (`/api/auth`, requiere `X-API-Key`):**
  * `POST /api/auth/register` -> Valida `name`, `email`, `password` (mín. 6 caracteres), hashea con `bcryptjs`, crea usuario con Prisma y retorna usuario (sin password) + JWT.
  * `POST /api/auth/login` -> Valida credenciales y retorna usuario (sin password) + JWT.
  * `GET /api/auth/renew` -> (Requiere también `JWT`) Renueva el token del usuario autenticado.
* **Tasks (`/api/tasks`, requiere `X-API-Key` + `JWT`):**
  * `GET /api/tasks` -> Lista únicamente las tareas del usuario autenticado (`req.user.id`), soportando filtros opcionales por query params (`?status=`, `?priority=`).
  * `GET /api/tasks/:id` -> Obtiene una tarea por ID verificando que pertenezca a `req.user.id`.
  * `POST /api/tasks` -> Crea una nueva tarea asociada a `req.user.id`.
  * `PUT /api/tasks/:id` -> Actualiza una tarea existente si pertenece al usuario.
  * `PATCH /api/tasks/:id/status` -> Actualiza rápidamente el estado (`PENDING`, `IN_PROGRESS`, `COMPLETED`).
  * `DELETE /api/tasks/:id` -> Elimina la tarea si pertenece al usuario.

### 7. Variables de Entorno (`.env.example`)

Incluye:
```env
PORT=4000
NODE_ENV=development
API_KEY=tu_api_key_secreta
DATABASE_URL="mysql://usuario:password@localhost:3306/tasks_db"
SECRET_JWT_SEED=tu_secreto_jwt_super_seguro
```

Genera todos los archivos completos, con tipado estricto en TypeScript (evitando `any`), sin código truncado ni comentarios `// TODO`, listos para instalar dependencias, ejecutar `npx prisma generate` y levantar el servidor.