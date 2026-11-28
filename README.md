# ShipNow

API de ShipNow separada en capas (controller, service y repository) para el curso de Backend 3.

## Como correrlo

1. Clonar el repo y entrar a la carpeta
2. Instalar todo con `npm install`
3. Crear un archivo `.env` copiando el `.env.example` y completarlo, por ejemplo:
```
PORT=8080
MONGODB_URI=mongodb://localhost:27017/shipnow
NODE_ENV=development
```
4. Correr `npm run dev`

Si falta alguna variable en el .env la app no arranca y te avisa cual falta.

## Rutas

- `/api/products` → get, get por id, post, put y delete
- `/api/users` → lo mismo

## Por que separe asi el service y el repository

En el repository deje solo lo que tiene que ver con Mongo: buscar, guardar, actualizar. Ahi tambien puse que traiga solo los que estan activos (porque el delete no borra, los marca como inactivos) y que nunca devuelva la contraseña de los usuarios.

En el service puse las reglas del negocio, por ejemplo que no se muestren productos sin stock, que el estado del producto cambie segun el stock, que no se repitan mails y que no se pueda borrar un admin.

Asi si cambia alguna regla solo toco el service, y el controller no sabe nada de la base de datos, solo recibe el pedido y responde.

## Mocks (pre entrega 2)

Agregue un router en `/api/mocks` para generar datos de prueba con faker. Los datos usan las constantes de roles, estados y prioridades, asi que siempre salen con valores validos.

### Ver datos falsos (no se guardan en la base)

- `GET /api/mocks/users?qty=5` → usuarios (clientes y algunos repartidores)
- `GET /api/mocks/repartidores?qty=5` → solo repartidores
- `GET /api/mocks/orders?qty=5` → pedidos con items, total, estado y prioridad
- `GET /api/mocks/deliveries?qty=5` → entregas, cada una con su pedido y repartidor si corresponde

Si no mandas `qty` genera 10. El maximo es 100.

### Cargar datos en Mongo

`POST /api/mocks/seed?coleccion=usuarios&qty=10`

Responde algo asi:
```
{ "insertados": 10, "coleccion": "usuarios" }
```

Opciones de `coleccion`: `usuarios`, `repartidores`, `pedidos`, `entregas`.

Hay que cargarlos en orden porque estan relacionados:
1. `usuarios` y `repartidores`
2. `pedidos` (se le asigna a cada pedido un usuario que ya exista)
3. `entregas` (se crean sobre pedidos que ya existan y se les asigna un repartidor, menos a los pendientes que quedan sin asignar)

Si intentas cargar pedidos sin tener usuarios, o entregas sin pedidos, te tira un error avisando.

### Donde quedo cada cosa

- `routes/mocks.router.js` → solo las rutas
- `controllers/mocks.controller.js` → recibe el pedido y responde
- `services/mocks.service.js` → arma los datos y maneja las relaciones
- `utils/mocking.js` → las funciones de faker que arman cada objeto
- `repositories/` → el `insertMany` y las busquedas que necesita el seed

## Manejo de errores (pre entrega 3)

Ahora los errores no se responden en cada controller. Los services tiran un `CustomError` cuando algo esta mal, el controller lo pasa con `next(error)` y el middleware `errorHandler` es el unico que arma la respuesta.

- `errors/errors.dictionary.js` → todos los errores de la api con su codigo, status y mensaje
- `errors/CustomError.js` → la clase de error propia, se crea con un error del diccionario
- `middlewares/errorHandler.js` → el middleware global. Tambien convierte errores de mongoose (id mal formado, validaciones, email repetido) y el JSON roto al mismo formato. Si ninguna ruta coincide devuelve `ROUTE_NOT_FOUND`

### Como se ve un error

Todos los errores responden asi:
```
{
  "status": "error",
  "error": {
    "code": "MOCK_NEGATIVE_QTY",
    "message": "La cantidad (qty) no puede ser negativa ni 0",
    "details": { "recibido": -5 }
  },
  "path": "/api/mocks/users?qty=-5",
  "timestamp": "2026-11-28T14:30:00.000Z"
}
```
`code` sirve para saber que paso sin leer el mensaje, y `details` trae info extra (o `null` si no hay).

### Casos para probar

Mocks:
- `GET /api/mocks/users?qty=abc` → 400 `MOCK_INVALID_QTY`
- `GET /api/mocks/users?qty=2.5` → 400 `MOCK_INVALID_QTY`
- `GET /api/mocks/users?qty=-5` o `qty=0` → 400 `MOCK_NEGATIVE_QTY`
- `GET /api/mocks/users?qty=500` → 400 `MOCK_QTY_EXCEEDED` (el maximo es 100)
- `POST /api/mocks/seed?coleccion=perros` → 400 `MOCK_INVALID_COLLECTION`
- `POST /api/mocks/seed?coleccion=pedidos` con la base vacia → 409 `MOCK_MISSING_DEPENDENCY`
- Si falla el insert en Mongo (por ej. con la base apagada) → 500 `MOCK_SEED_FAILED`

Productos y usuarios:
- `GET /api/products/123` → 400 `INVALID_ID`
- `GET /api/users/<id que no existe>` → 404 `USER_NOT_FOUND`
- `POST /api/products` con `{ "title": "x" }` → 400 `PRODUCT_MISSING_FIELDS`
- `POST /api/products` con precio negativo → 400 `PRODUCT_INVALID_PRICE`
- `POST /api/users` con `"role": "JEFE"` → 400 `USER_INVALID_ROLE`
- `POST /api/users` con un email que ya existe → 409 `USER_EMAIL_EXISTS`
- `DELETE /api/users/<id de un admin>` → 403 `USER_ADMIN_DELETE`
- Cualquier ruta que no exista → 404 `ROUTE_NOT_FOUND`
