# src/domain/api.interface.ts

Este módulo define y exporta `ApiResponse<T>` para respuestas exitosas y `ApiErrorResponse` para errores. Son tipos estáticos: no generan validación ni código en ejecución.

## Dependencias externas

No importa paquetes externos.

## Conexiones internas

- [`src/app.ts`](../app.md), [`src/controllers/auth.controller.ts`](../controllers/auth.controller.md), [`src/controllers/task.controller.ts`](../controllers/task.controller.md) y [`src/routes/index.ts`](../routes/index.md) usan `ApiResponse<T>` para mantener la forma `{ ok, message, data }`.
- Los middlewares de errores construyen la variante equivalente de error con `ok: false`, `message` y `errors`.

## Tipos exportados

- `ApiResponse<T>` fija `ok` en `true`, exige un mensaje y permite tipar `data` según el recurso.
- `ApiErrorResponse` fija `ok` en `false`, exige un mensaje y representa `errors` como arreglo de elementos desconocidos.
