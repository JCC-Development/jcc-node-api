# src/models/task.repository.ts

Este módulo exporta por defecto `taskRepository`, que encapsula lecturas y escrituras Prisma sobre tareas. Las operaciones por registro usan simultáneamente el id de tarea y el id del usuario para impedir acceso cruzado.

## Dependencias externas

`@prisma/client` aporta `Prisma.TaskWhereInput` y `Task` para tipar filtros y resultados. El cliente ejecuta las operaciones contra la base de datos.

## Conexiones internas

- [`src/database/prisma.ts`](../database/prisma.md) proporciona la instancia compartida `prisma`.
- [`src/domain/task.interface.ts`](../domain/task.interface.md) define filtros y DTOs.
- [`src/services/task.service.ts`](../services/task.service.md) aplica las reglas de negocio y consume este repositorio.
- [`prisma/schema.prisma`](../../prisma/schema.md) define columnas y enums.

## Operaciones

- `findAllByUser` siempre filtra por `userId`, agrega filtros opcionales y ordena por fecha de creación descendente.
- `findByIdAndUser` busca por ambos identificadores y devuelve `null` cuando no hay coincidencia.
- `create` convierte `dueDate` textual a `Date`, aplica valores opcionales nulos y asigna el usuario autenticado.
- `update` aplica solo valores presentes; `undefined` no modifica una columna, mientras que `null` puede limpiar `description` o `dueDate`.
- `updateStatus` actualiza estado acotando por id y usuario.
- `delete` elimina mediante ambos identificadores.

Los errores Prisma se propagan al handler global; no se convierten en errores HTTP dentro del repositorio.
