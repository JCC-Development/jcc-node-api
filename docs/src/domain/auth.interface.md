# src/domain/auth.interface.ts

Este módulo exporta los DTOs `CreateUserDto` y `LoginDto`, además de `AuthData`, el contrato de la respuesta de autenticación con usuario público y token. Estos tipos no validan por sí mismos el JSON recibido.

## Dependencias externas

No importa paquetes npm directamente.

## Conexiones internas

- [`src/domain/user.interface.ts`](./user.interface.md): aporta `PublicUser`, que evita incluir la contraseña en `AuthData`.
- [`src/routes/auth.routes.ts`](../routes/auth.routes.md) valida en ejecución los campos asociados a los DTOs.
- [`src/controllers/auth.controller.ts`](../controllers/auth.controller.md) tipa las respuestas con `AuthData`.
- [`src/services/auth.service.ts`](../services/auth.service.md) consume los DTOs como entrada de negocio.

## Tipos exportados

- `CreateUserDto`: nombre, correo y contraseña en texto de entrada; el servicio transforma la contraseña antes de persistirla.
- `LoginDto`: correo y contraseña presentados durante el inicio de sesión.
- `AuthData`: `user: PublicUser` y `token: string`.
