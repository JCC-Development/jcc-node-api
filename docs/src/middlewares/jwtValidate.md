# src/middlewares/jwtValidate.ts

Este módulo exporta por defecto `jwtValidate`, que valida `Authorization: Bearer <token>` y asigna el payload autenticado a `req.user` antes de continuar.

## Dependencias externas

Importa `TokenExpiredError` desde `jsonwebtoken` para distinguir el vencimiento del resto de tokens inválidos.

## Conexiones internas

- [`src/helpers/jwt.ts`](../helpers/jwt.md) aporta `verifyJwt`, que valida firma y forma del payload.
- [`src/domain/user.interface.ts`](../domain/user.interface.md) amplía `Request` y tipa `req.user`.
- [`src/routes/auth.routes.ts`](../routes/auth.routes.md) lo aplica a la renovación.
- [`src/routes/task.routes.ts`](../routes/task.routes.md) lo aplica a todos los endpoints de tareas.

## Flujo y errores

1. Lee el header `Authorization` y separa esquema y token.
2. Si no es un Bearer válido o falta el token, responde `401` sin llamar a `next`.
3. Llama a `verifyJwt`; si tiene éxito asigna el payload a `req.user` y continúa.
4. Si falla, responde `401` con `Token has expired` para `TokenExpiredError` y `Invalid token` para otros errores de verificación.
