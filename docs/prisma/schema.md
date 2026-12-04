# prisma/schema.prisma

Este archivo declara el datasource MySQL/MariaDB, los modelos persistidos y los enums de tareas. Prisma lo usa para generar el cliente tipado y sincronizar o migrar la base de datos.

## Bloques de configuración

- `generator client` selecciona `prisma-client-js`. `binaryTargets` pide cliente nativo y motores para los destinos Linux indicados, para facilitar despliegues en distintos hosting.
- `datasource db` usa el proveedor `mysql` y obtiene la URL desde `DATABASE_URL`; el valor real no se incluye aquí.

## Modelos y relaciones

- `User` se mapea a la tabla `users`; contiene nombre, correo único, contraseña y marcas de tiempo. `tasks` representa la relación uno-a-muchos con las tareas.
- `Task` se mapea a `tasks`; contiene `userId`, título, descripción opcional, estado, prioridad, vencimiento opcional y marcas de tiempo. El índice por `userId` facilita búsquedas del usuario.
- La relación referencia `User.id` y `onDelete: Cascade`, de modo que eliminar un usuario elimina sus tareas asociadas.
- `TaskStatus` define `PENDING`, `IN_PROGRESS` y `COMPLETED`; `TaskPriority` define `LOW`, `MEDIUM` y `HIGH`.
- `@map` y `@@map` conservan nombres de columnas/tablas snake_case en SQL mientras el código usa propiedades camelCase.

## Conexiones internas

- [`src/database/prisma.ts`](../src/database/prisma.md) instancia Prisma Client y expone la operación de conexión.
- [`package.json`](../package.md) contiene los comandos `prisma:generate`, `prisma:migrate`, `prisma:push` y el build.
