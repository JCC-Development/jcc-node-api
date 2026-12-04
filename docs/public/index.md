# public/index.html

Este archivo es una página HTML estática de bienvenida que describe brevemente Tasks API. No exporta módulos ni es montada explícitamente por Express en la configuración actual.

## Dependencias externas

No carga paquetes, scripts ni hojas de estilo externos.

## Flujo

El navegador renderiza el título y el texto informativo. La aplicación Express se configura en [`src/app.ts`](../src/app.md); actualmente no registra `express.static('public')`, por lo que la página no se sirve automáticamente desde la API.
