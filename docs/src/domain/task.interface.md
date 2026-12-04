# src/domain/task.interface.ts

Este módulo exporta `CreateTaskDto`, `UpdateTaskDto`, `TaskFilters` y el alias `TaskRecord`. Define las formas de entrada y consulta de tareas que usan servicios, controladores y repositorio.

## Dependencias externas

Importa los tipos `Task`, `TaskPriority` y `TaskStatus` generados por Prisma. Por ello, aunque la carpeta se llama `domain`, algunos contratos actuales dependen del ORM.

## Conexiones internas

- [`prisma/schema.prisma`](../../prisma/schema.md) es la fuente de los enums y del modelo `Task`.
- [`src/services/task.service.ts`](../services/task.service.md), [`src/models/task.repository.ts`](../models/task.repository.md) y [`src/controllers/task.controller.ts`](../controllers/task.controller.md) consumen estos DTOs o tipos.
- [`src/routes/task.routes.ts`](../routes/task.routes.md) valida valores permitidos antes de llamar al controlador.

## Tipos exportados

- `CreateTaskDto`: título obligatorio, descripción opcional, estado/prioridad opcionales y fecha `dueDate` como texto ISO o `null`.
- `UpdateTaskDto`: las mismas propiedades opcionales para actualizar parcialmente mediante `PUT`.
- `TaskFilters`: filtros opcionales por estado y prioridad.
- `TaskRecord`: alias directo del tipo `Task` de Prisma.
