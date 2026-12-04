# src/app.ts

Este archivo crea y exporta por defecto `app`, la instancia principal de Express con middlewares globales, rutas `/api`, respuesta de ruta inexistente y manejo central de errores.

## Dependencias externas

- `express`: crea la aplicación y decodifica cuerpos JSON y de formularios.
- `helmet`: añade cabeceras HTTP de seguridad con su configuración predeterminada.
- `cors`: habilita CORS con opciones predeterminadas; en este estado no restringe orígenes mediante una lista propia.
- `morgan('combined')`: registra solicitudes con el formato Combined Log Format, incluyendo datos típicos de método, ruta, estado, tamaño y tiempo de respuesta.
- `express.json({ limit: '100kb' })` y `express.urlencoded({ extended: false, limit: '100kb' })`: limitan el tamaño de cuerpos para acotar consumo de memoria/abuso; `extended: false` permite el parser simple de formularios sin estructuras anidadas complejas.

## Conexiones internas

- [`src/domain/api.interface.ts`](./domain/api.interface.md): aporta el tipo `ApiResponse` usado para tipar respuestas del proyecto.
- [`src/routes/index.ts`](./routes/index.md): proporciona el router montado bajo `/api`.
- [`src/middlewares/errorHandler.ts`](./middlewares/errorHandler.md): exporta `AppError` para el 404 y el middleware de errores global.

## Flujo paso a paso

1. Crea `app` con Express.
2. Registra Helmet, CORS y Morgan antes de procesar las rutas.
3. Instala parsers JSON y URL-encoded con límite de 100 KB.
4. Monta `apiRoutes` en `/api`.
5. Si ninguna ruta respondió, pasa un `AppError` con estado 404 al siguiente middleware.
6. Instala `errorHandler` al final para convertir errores en respuestas JSON uniformes.

La carpeta `public/` no se monta aquí mediante `express.static`; véase [`public/index.html`](../public/index.md).
