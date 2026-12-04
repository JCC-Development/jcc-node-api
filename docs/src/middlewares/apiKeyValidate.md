# src/middlewares/apiKeyValidate.ts

Este módulo exporta por defecto `apiKeyValidate`, un middleware Express que exige `X-API-Key` y la compara con la configuración de la aplicación.

## Dependencias externas

Usa `timingSafeEqual` de `node:crypto` para comparar bytes sin una comparación dependiente del prefijo coincidente. Primero compara longitudes porque `timingSafeEqual` requiere buffers del mismo tamaño.

## Conexiones internas

- [`src/config/config.ts`](../config/config.md) proporciona `config.apiKey`.
- [`src/routes/index.ts`](../routes/index.md) ejecuta este middleware antes de health, auth y tareas.

## Flujo y respuestas

1. Si la clave esperada no está configurada, responde `500` con un error de configuración.
2. Si falta `X-API-Key`, responde `401`.
3. Si la longitud o el contenido no coinciden, responde `403`.
4. Si coincide, llama a `next()` para continuar al router.

Las respuestas de rechazo usan la forma `{ ok: false, message, errors: [] }`.
