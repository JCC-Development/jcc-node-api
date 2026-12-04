# src/helpers/jwt.ts

Este módulo exporta `generateJwt(payload)`, que crea un JWT asíncrono de dos horas, y `verifyJwt(token)`, que verifica su firma y estructura y devuelve un `IJwtPayload`.

## Dependencias externas

`jsonwebtoken` firma y verifica los tokens. La opción `expiresIn: '2h'` limita la vigencia de cada token a dos horas.

## Conexiones internas

- [`src/domain/user.interface.ts`](../domain/user.interface.md) define `IJwtPayload`.
- [`src/config/config.ts`](../config/config.md) provee `jwtSeed`, que se valida en `getJwtSeed()`.
- [`src/services/auth.service.ts`](../services/auth.service.md) crea tokens después de autenticar o registrar al usuario.
- [`src/middlewares/jwtValidate.ts`](../middlewares/jwtValidate.md) verifica tokens de solicitudes protegidas.

## Flujo y errores

1. `getJwtSeed()` devuelve el secreto configurado; si falta, lanza error explícito.
2. `generateJwt` envuelve la firma callback de `jsonwebtoken` en una promesa. Rechaza ante error de firma o token vacío; resuelve el token generado.
3. `verifyJwt` usa la verificación criptográfica de la librería. Luego rechaza payloads de texto o payloads sin `id` numérico y `email` de texto.
4. Un token expirado o inválido produce error, que el middleware JWT transforma en respuesta 401.
