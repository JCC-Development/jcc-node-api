# src/routes/task.routes.ts

Este módulo crea y exporta por defecto el router de tareas. Define las rutas CRUD, el cambio rápido de estado, las reglas de entrada y la autenticación JWT que se aplica a todos los endpoints.

## Dependencias externas

- `express` aporta `Router()`.
- `express-validator` aporta `body`, `param` y `query` para comprobar cuerpo, identificadores y filtros.

## Conexiones internas

- [`src/controllers/task.controller.ts`](../controllers/task.controller.md): recibe solicitudes después de autenticación y validación.
- [`src/middlewares/fieldsValidate.ts`](../middlewares/fieldsValidate.md): consolida errores de validación.
- [`src/middlewares/jwtValidate.ts`](../middlewares/jwtValidate.md): se instala con `router.use`, por tanto protege cada endpoint de este router.
- El router padre [`src/routes/index.ts`](./index.md) ya ha validado la API Key y monta este router en `/tasks`.

## Reglas y endpoints

Los valores admitidos son `PENDING`, `IN_PROGRESS`, `COMPLETED` para estado y `LOW`, `MEDIUM`, `HIGH` para prioridad. Los identificadores deben ser enteros positivos. `dueDate` es opcional, acepta `null` o una fecha ISO 8601.

- `GET /`: permite filtros opcionales `status` y `priority`.
- `GET /:id`: valida el identificador.
- `POST /`: requiere título no vacío de hasta 150 caracteres; valida descripción opcional, enums y fecha.
- `PUT /:id`: valida id y los campos opcionales enviados; un cuerpo vacío se rechaza más adelante por el servicio.
- `PATCH /:id/status`: exige un estado válido.
- `DELETE /:id`: valida id antes de delegar.

En cada endpoint, las reglas se ejecutan antes de `fieldsValidate` y del controlador. El acceso a los registros siempre se acota al usuario del JWT en la capa de servicio/repositorio.
