# src/database/prisma.ts

Este módulo exporta `prisma`, una instancia compartida de `PrismaClient`, y `connectDB()`, función asíncrona que establece explícitamente la conexión al datasource antes de iniciar el servidor.

## Dependencias externas

`@prisma/client` proporciona `PrismaClient`, el cliente generado desde [`prisma/schema.prisma`](../../prisma/schema.md).

## Conexiones internas

- [`src/index.ts`](../index.md) llama a `connectDB()` antes de escuchar y usa `prisma.$disconnect()` al apagar.
- [`src/models/user.repository.ts`](../models/user.repository.md), [`src/models/task.repository.ts`](../models/task.repository.md) y [`src/routes/index.ts`](../routes/index.md) consumen la instancia compartida.

## Flujo paso a paso

1. Declara en `globalThis` un espacio opcional `prisma` con tipo `PrismaClient`.
2. Reutiliza `globalForPrisma.prisma` si ya existe; de lo contrario, instancia `PrismaClient`.
3. En entornos distintos de `production`, guarda la instancia en `globalThis`. Esto evita crear clientes nuevos en cada recarga del módulo durante desarrollo.
4. `connectDB()` espera `prisma.$connect()`. Los errores se propagan al arranque y son reportados por [`src/index.ts`](../index.md).

El patrón mantiene una instancia por proceso; el límite efectivo de conexiones también depende de la configuración de base de datos y de la cantidad de procesos del hosting.
