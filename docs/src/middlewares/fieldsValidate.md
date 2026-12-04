# src/middlewares/fieldsValidate.ts

Este módulo exporta por defecto `fieldsValidate`, middleware que inspecciona el resultado acumulado de las reglas de `express-validator` y detiene la solicitud si hay campos inválidos.

## Dependencias externas

`express-validator` aporta `validationResult(req)`, que recoge los errores producidos por las reglas aplicadas previamente en las rutas.

## Conexiones internas

- [`src/routes/auth.routes.ts`](../routes/auth.routes.md) y [`src/routes/task.routes.ts`](../routes/task.routes.md) lo ejecutan después de las reglas de cada endpoint.

## Flujo y respuestas

1. Recupera errores asociados a la solicitud.
2. Si encuentra alguno, responde `400` con `ok: false`, mensaje `Validation failed` y `result.array()` como detalle.
3. Si no encuentra errores, llama a `next()`.

El middleware no declara reglas por sí mismo; las reglas y mensajes están junto a cada ruta.
