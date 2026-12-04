# src/middlewares/errorHandler.ts

Este módulo exporta la clase `AppError` y, por defecto, `errorHandler`, el último middleware de Express. `AppError` transporta `message`, `statusCode` y opcionalmente un arreglo `errors`; el handler normaliza excepciones HTTP y conocidas de Prisma.

## Dependencias externas

- `@prisma/client` permite identificar `PrismaClientKnownRequestError` y los códigos conocidos.
- Express aporta el tipo `ErrorRequestHandler`.

## Conexiones internas

- [`src/app.ts`](../app.md) registra el middleware al final de la cadena y usa `AppError` para el 404.
- [`src/services/auth.service.ts`](../services/auth.service.md) y [`src/services/task.service.ts`](../services/task.service.md) lanzan `AppError` para condiciones de negocio.
- [`src/helpers/asyncHandler.ts`](../helpers/asyncHandler.md) envía rechazos asíncronos a este handler.
- Los repositorios Prisma están en [`src/models/user.repository.ts`](../models/user.repository.md) y [`src/models/task.repository.ts`](../models/task.repository.md).

## Flujo de errores

1. Si las cabeceras ya se enviaron, delega el error a Express con `next(error)`.
2. Reconoce el error de parseo JSON de Express y devuelve `400` con `Malformed JSON request`.
3. Traduce códigos Prisma: `P2002` a conflicto `409`, `P2025` a no encontrado `404`, y `P2003` a relación inválida `400`.
4. Para `AppError`, utiliza su estado, mensaje y detalles.
5. Para errores no reconocidos, responde `500` con mensaje genérico y registra el objeto completo en consola.
6. Las respuestas siguen `{ ok: false, message, errors }`; los errores internos no exponen su mensaje al cliente.
