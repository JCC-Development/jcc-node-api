# src/controllers/task.controller.ts

Este módulo exporta por defecto handlers HTTP para listar, obtener, crear, actualizar, cambiar estado y eliminar tareas. Lee la identidad autenticada de `req.user`, delega la lógica de negocio y entrega JSON.

## Dependencias externas

- `@prisma/client` provee los enums `TaskStatus` y `TaskPriority`, usados para validar filtros a nivel de tipos y transformar la consulta.
- Express aporta el tipo `RequestHandler`.

## Conexiones internas

- [`src/domain/api.interface.ts`](../domain/api.interface.md) define el sobre de respuestas exitosas.
- [`src/domain/task.interface.ts`](../domain/task.interface.md) define DTOs y filtros.
- [`src/helpers/asyncHandler.ts`](../helpers/asyncHandler.md) reenvía errores asíncronos.
- [`src/services/task.service.ts`](../services/task.service.md) ejecuta reglas y persistencia.
- [`src/domain/user.interface.ts`](../domain/user.interface.md) tipa `req.user` mediante la ampliación de Express.

## Flujo de handlers

- `toTaskFilters` conserva solo filtros de cadena que correspondan a valores de los enums Prisma.
- `list` pasa `req.user.id` y filtros al servicio.
- `get`, `update`, `updateStatus` y `remove` convierten `req.params.id` a número y pasan también el id del usuario autenticado.
- `create` pasa el cuerpo validado y el id del usuario; el usuario no se toma del cuerpo de la solicitud.
- Las respuestas de lectura y actualización son `200`; la creación es `201`; la eliminación devuelve `data: null`.

Las rutas ya validan contenido y JWT antes de llegar aquí. Errores del servicio o repositorio se envían al middleware global.
