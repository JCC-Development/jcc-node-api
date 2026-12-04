# src/domain/user.interface.ts

Este módulo exporta `PublicUser`, el payload `IJwtPayload` y una ampliación global de `Express.Request` para que `req.user` tenga los campos `id` y `email`.

## Dependencias externas

Importa el tipo `User` generado por Prisma. `PublicUser` se define como `Omit<User, 'password'>`, por lo que su forma también hereda el modelo del ORM.

## Conexiones internas

- [`prisma/schema.prisma`](../../prisma/schema.md) define el modelo persistente del cual procede el tipo.
- [`src/domain/auth.interface.ts`](./auth.interface.md) usa `PublicUser`.
- [`src/helpers/jwt.ts`](../helpers/jwt.md) consume `IJwtPayload` para firmar y validar tokens.
- [`src/middlewares/jwtValidate.ts`](../middlewares/jwtValidate.md) asigna el payload validado a `req.user`.

## Flujo y tipado

La ampliación dentro de `declare global` hace que Express reconozca `req.user` en controladores y handlers. `IJwtPayload` contiene el identificador numérico y correo que se firman en el JWT; no incluye contraseña ni otros datos del usuario.
