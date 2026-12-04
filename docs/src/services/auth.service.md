# src/services/auth.service.ts

Este módulo exporta por defecto `authService`, que implementa registro, inicio de sesión y renovación del token. Combina hash de contraseñas, acceso al repositorio de usuarios y generación JWT; devuelve `AuthData` con datos públicos.

## Dependencias externas

`bcryptjs` aplica `hash(password, 10)` con un factor de costo 10 al registrar y compara el texto recibido con el hash guardado durante login. No se devuelve la contraseña en texto ni su hash.

## Conexiones internas

- [`src/domain/auth.interface.ts`](../domain/auth.interface.md) define entradas y resultado.
- [`src/middlewares/errorHandler.ts`](../middlewares/errorHandler.md) aporta `AppError` para credenciales inválidas y usuario ausente.
- [`src/helpers/jwt.ts`](../helpers/jwt.md) firma el token después de cada operación exitosa.
- [`src/models/user.repository.ts`](../models/user.repository.md) busca o crea usuarios.

## Flujo y errores

- `register`: genera hash, crea el usuario y firma token con `id` y `email`. Un duplicado Prisma se traduce posteriormente a `409` por el error handler.
- `login`: busca por correo, compara contraseña; si no existe el usuario o no coincide, lanza `AppError` 401 con mensaje genérico. Si coincide, construye explícitamente un objeto público sin contraseña y firma token.
- `renew`: consulta el usuario por id; si ya no existe, lanza `AppError` 404. Si existe, firma un token nuevo.

Los errores de base de datos o firma no se ocultan y llegan al handler global.
