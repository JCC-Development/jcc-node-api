# src/controllers/auth.controller.ts

Este módulo exporta por defecto un objeto con los handlers HTTP `register`, `login` y `renew`. Adapta cada solicitud Express a una llamada de servicio y serializa el resultado en el contrato de respuesta exitoso.

## Dependencias externas

Importa `RequestHandler` como tipo de Express; no añade lógica de autenticación de bajo nivel.

## Conexiones internas

- [`src/domain/api.interface.ts`](../domain/api.interface.md): tipa el sobre JSON de respuesta.
- [`src/domain/auth.interface.ts`](../domain/auth.interface.md): tipa `AuthData`, `CreateUserDto` y `LoginDto`.
- [`src/helpers/asyncHandler.ts`](../helpers/asyncHandler.md): conecta errores de promesas al middleware global.
- [`src/services/auth.service.ts`](../services/auth.service.md): realiza las operaciones de negocio.

## Flujo de handlers

- `register` interpreta `req.body` como `CreateUserDto`, llama al servicio y devuelve `201 Account created`.
- `login` interpreta el cuerpo como `LoginDto` y devuelve `200 Login successful`.
- `renew` toma `req.user.id` —previamente instalado por el middleware JWT— y devuelve `200 Token renewed`.

Cada respuesta incluye `{ ok: true, message, data }`; los errores se propagan a `errorHandler`.
