# src/routes/index.ts

Este módulo crea y exporta por defecto el router raíz de `/api`. Aplica la API Key a todos sus endpoints, define el health check y monta los routers de autenticación y tareas.

## Dependencias externas

`express` aporta `Router()`. El router se reutiliza dentro de la aplicación principal sin crear otro servidor.

## Conexiones internas

- [`src/database/prisma.ts`](../database/prisma.md): aporta `prisma`, utilizado para verificar la base en health check.
- [`src/domain/api.interface.ts`](../domain/api.interface.md): aporta `ApiResponse` para tipar la respuesta correcta.
- [`src/helpers/asyncHandler.ts`](../helpers/asyncHandler.md): reenvía rechazos de la consulta de salud al middleware global.
- [`src/middlewares/apiKeyValidate.ts`](../middlewares/apiKeyValidate.md): se instala antes de las rutas hijas y protege también `/health`.
- [`src/routes/auth.routes.ts`](./auth.routes.md) y [`src/routes/task.routes.ts`](./task.routes.md): routers montados en `/auth` y `/tasks`.

## Flujo paso a paso

1. Crea un router y registra `apiKeyValidate` como middleware general; todas las rutas que siguen requieren `X-API-Key`.
2. `GET /health` ejecuta `prisma.$queryRaw\`SELECT 1\``. Si el query se resuelve, responde `200` con estado saludable y base conectada. Un rechazo se propaga mediante `asyncHandler`.
3. Monta autenticación bajo `/auth` y tareas bajo `/tasks`.
4. Con el montaje de [`src/app.ts`](../app.md), las rutas completas quedan bajo prefijo `/api`.
