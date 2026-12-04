# src/models/user.repository.ts

Este módulo exporta por defecto `userRepository`, un adaptador de persistencia Prisma para localizar y crear usuarios. Las operaciones que devuelven un usuario público seleccionan explícitamente sus campos sin contraseña.

## Dependencias externas

`@prisma/client` aporta `Prisma.UserSelect` para verificar el objeto de selección en compilación. Las consultas se ejecutan mediante `PrismaClient`.

## Conexiones internas

- [`src/database/prisma.ts`](../database/prisma.md) proporciona la instancia única `prisma`.
- [`src/domain/user.interface.ts`](../domain/user.interface.md) aporta el tipo `PublicUser`.
- [`src/services/auth.service.ts`](../services/auth.service.md) consume los métodos del repositorio.
- [`prisma/schema.prisma`](../../prisma/schema.md) define el modelo persistente.

## Operaciones

- `findByEmail(email)` consulta el correo único y retorna el registro completo porque login necesita verificar el hash de contraseña; este resultado solo se usa internamente.
- `findById(id)` selecciona id, nombre, email y fechas, omitiendo `password`.
- `create(data)` crea el registro y usa el mismo `select` público en la respuesta.

Los errores de Prisma se propagan sin ocultarse para que el middleware global los traduzca.
