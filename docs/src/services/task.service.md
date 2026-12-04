# src/services/task.service.ts

Este módulo exporta por defecto `taskService`, que concentra las reglas para operaciones de tareas y asegura que un registro exista y pertenezca al usuario antes de consultarlo o modificarlo.

## Dependencias externas

Importa `Task` y `TaskStatus` de `@prisma/client`, por lo que las firmas del servicio dependen de tipos generados por Prisma.

## Conexiones internas

- [`src/domain/task.interface.ts`](../domain/task.interface.md) define DTOs y filtros.
- [`src/middlewares/errorHandler.ts`](../middlewares/errorHandler.md) aporta `AppError` para respuestas de negocio.
- [`src/models/task.repository.ts`](../models/task.repository.md) ejecuta las consultas.
- [`src/controllers/task.controller.ts`](../controllers/task.controller.md) llama a estos métodos desde HTTP.

## Operaciones y manejo de errores

- `ensureTaskExists` consulta por id y userId; si no encuentra coincidencia, lanza `AppError` 404.
- `list` delega filtros y userId al repositorio.
- `get` retorna el resultado comprobado por `ensureTaskExists`.
- `create` delega la creación asociada al usuario.
- `update` exige primero que la tarea exista y rechaza el objeto si todos sus campos son `undefined`; de lo contrario, persiste cambios.
- `updateStatus` comprueba pertenencia y actualiza el estado.
- `delete` comprueba pertenencia y elimina; su resultado de servicio es `void`.

La comprobación y escritura se realizan en pasos separados; el repositorio también incluye el usuario en los filtros de actualización y eliminación.
