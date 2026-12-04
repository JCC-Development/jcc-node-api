# package.json

Este manifiesto define Tasks API como paquete npm privado, enumera sus dependencias y ofrece los comandos de desarrollo, compilación, ejecución y sincronización del esquema Prisma. No exporta módulos de aplicación; npm lo utiliza para instalar y ejecutar el proyecto.

## Dependencias externas

- `express`, `cors`, `helmet` y `morgan`: servidor HTTP, CORS, cabeceras de seguridad y registro de solicitudes.
- `@prisma/client`: cliente tipado utilizado por repositorios y health check.
- `dotenv`: carga variables locales a través de `dotenv/config`.
- `bcryptjs` y `jsonwebtoken`: hash de contraseñas y emisión/verificación de JWT.
- `express-validator`: validación y normalización de datos de entrada.
- Desarrollo: `typescript`, `ts-node`, `nodemon`, `prisma` y definiciones `@types/*`.

## Scripts

| Script | Comportamiento |
|---|---|
| `npm run dev` | Ejecuta `nodemon src/index.ts`; nodemon reinicia el proceso cuando detecta cambios y `ts-node` permite ejecutar TypeScript directamente. |
| `npm run build` | Ejecuta `prisma generate` y luego `tsc`, generando el cliente de base de datos y JavaScript en `dist/`. |
| `npm start` | Ejecuta `node dist/index.js`, pensado para producción después de compilar. |
| `npm run prisma:generate` | Regenera Prisma Client desde el esquema. |
| `npm run prisma:migrate` | Ejecuta `prisma migrate dev` para crear/aplicar migraciones de desarrollo. |
| `npm run prisma:push` | Sincroniza el esquema con la base mediante `prisma db push`, sin crear una migración versionada. |

Las reglas de salida y resolución de módulos están en [`tsconfig.json`](./tsconfig.md); el modelo de datos está en [`prisma/schema.prisma`](./prisma/schema.md).
