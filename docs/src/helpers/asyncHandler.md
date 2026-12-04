# src/helpers/asyncHandler.ts

Este módulo exporta por defecto `asyncHandler`, un adaptador que convierte un controlador asíncrono en un `RequestHandler` de Express y reenvía rechazos de promesas a `next(error)`.

## Dependencias externas

Importa únicamente tipos (`NextFunction`, `Request`, `RequestHandler`, `Response`) de Express; no ejecuta lógica externa en tiempo de ejecución.

## Conexiones internas

- [`src/controllers/auth.controller.ts`](../controllers/auth.controller.md), [`src/controllers/task.controller.ts`](../controllers/task.controller.md) y [`src/routes/index.ts`](../routes/index.md) lo usan para que las excepciones asíncronas alcancen [`src/middlewares/errorHandler.ts`](../middlewares/errorHandler.md).

## Flujo paso a paso

1. `asyncHandler` recibe un `AsyncController` que retorna `Promise<void>`.
2. Devuelve un handler Express que invoca la función con `req`, `res` y `next`.
3. `void` marca que no se espera la promesa en el flujo síncrono; `.catch(next)` conecta cualquier rechazo al pipeline de errores.
4. No transforma ni oculta el error: el middleware global decide su respuesta HTTP.
