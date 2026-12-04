# src/config/config.ts

Este módulo carga variables de entorno, valida `PORT` y exporta el objeto `config` con `port`, `nodeEnv`, `apiKey` y `jwtSeed`. No proporciona valores secretos predeterminados para la API Key ni el secreto JWT.

## Dependencias externas

`dotenv/config` carga automáticamente las variables definidas localmente en `.env` al importar el módulo. No se asignan opciones adicionales.

## Conexiones internas

- [`.env`](../../.env.md) y [`.env.example`](../../.env.example.md) documentan las variables esperadas sin mostrar secretos locales.
- [`src/index.ts`](../index.md) consume `port` y `nodeEnv`.
- [`src/helpers/jwt.ts`](../helpers/jwt.md) consume `jwtSeed`.
- [`src/middlewares/apiKeyValidate.ts`](../middlewares/apiKeyValidate.md) consume `apiKey`.

## Flujo paso a paso

1. Convierte `process.env.PORT` a número y usa `4000` si no está definido.
2. Comprueba que sea un entero entre 1 y 65535; si no, lanza un error durante la carga de configuración.
3. Construye `config`; `NODE_ENV` toma `development` si falta, mientras que `API_KEY` y `SECRET_JWT_SEED` quedan sin definir si no se configuraron.
4. Los consumidores deben tratar la falta de secretos según su responsabilidad: la API Key responde error de configuración y el helper JWT lanza una excepción.
