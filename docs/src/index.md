# src/index.ts

Este es el punto de entrada de ejecución de la API. No exporta valores: define `startServer`, conecta Prisma, inicia el servidor Express y registra el apagado ordenado ante las señales del sistema.

## Dependencias externas

Usa las APIs de Node `process` y `console` para señales, códigos de salida y mensajes de diagnóstico.

## Conexiones internas

- [`src/app.ts`](./app.md): importa la instancia Express ya configurada.
- [`src/config/config.ts`](./config/config.md): importa el puerto y el entorno de ejecución.
- [`src/database/prisma.ts`](./database/prisma.md): importa `connectDB` para conectar antes de escuchar y `prisma` para cerrar el cliente al apagar.

## Flujo paso a paso

1. `startServer()` espera `connectDB()`. Si la conexión falla, el `catch` superior registra el error y establece `process.exitCode = 1`; el servidor no empieza a escuchar.
2. Con la base conectada, `app.listen(config.port)` comienza a recibir solicitudes y muestra el puerto y entorno.
3. `shutdown` cierra primero el listener HTTP para no aceptar nuevas solicitudes.
4. Cuando Express termina las conexiones abiertas, llama a `prisma.$disconnect()`. Si funciona, termina con código `0`; si falla, registra el error y termina con código `1`.
5. Se registra `shutdown` para `SIGINT` y `SIGTERM`, habituales al interrumpir el proceso o detener un servicio.

En desarrollo, [`package.json`](../package.md) ejecuta esta entrada mediante `nodemon` y `ts-node`; en producción ejecuta la salida compilada `dist/index.js`.
