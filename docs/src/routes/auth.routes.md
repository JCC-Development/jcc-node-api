# src/routes/auth.routes.ts

Este módulo crea y exporta por defecto el router de autenticación. Declara registro, inicio de sesión y renovación JWT; el router raíz ya exige API Key para todas estas rutas.

## Dependencias externas

- `express` aporta `Router()`.
- `express-validator` aporta `body()` y las cadenas de validación/sanitización que comprueban los campos antes del controlador.

## Conexiones internas

- [`src/controllers/auth.controller.ts`](../controllers/auth.controller.md): ejecuta la operación de aplicación tras validar los campos.
- [`src/middlewares/fieldsValidate.ts`](../middlewares/fieldsValidate.md): responde `400` si fallan las reglas de validación.
- [`src/middlewares/jwtValidate.ts`](../middlewares/jwtValidate.md): protege `/renew` con Bearer JWT.

## Endpoints y flujo

- `POST /register`: recorta y exige `name` (máximo 100), valida email y lo normaliza, y exige contraseña de al menos seis caracteres. Después llama `fieldsValidate` y `authController.register`.
- `POST /login`: valida y normaliza email, exige contraseña no vacía, valida errores y delega en `authController.login`.
- `GET /renew`: primero valida el JWT y luego llama `authController.renew`.

Los mensajes de validación se incorporan a la respuesta uniforme del middleware de campos. El prefijo completo es `/api/auth`, establecido en [`src/routes/index.ts`](./index.md).
