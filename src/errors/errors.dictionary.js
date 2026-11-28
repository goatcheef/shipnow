// diccionario con todos los errores que puede devolver la api
// cada uno tiene un codigo propio, el status http y un mensaje por defecto
export const ERRORS = Object.freeze({
  // generales
  INTERNAL_ERROR: { code: 'INTERNAL_ERROR', status: 500, message: 'Error interno del servidor' },
  ROUTE_NOT_FOUND: { code: 'ROUTE_NOT_FOUND', status: 404, message: 'La ruta solicitada no existe' },
  INVALID_ID: { code: 'INVALID_ID', status: 400, message: 'El id enviado no es valido' },
  INVALID_JSON: { code: 'INVALID_JSON', status: 400, message: 'El body no es un JSON valido' },
  VALIDATION_ERROR: { code: 'VALIDATION_ERROR', status: 400, message: 'Los datos enviados no son validos' },
  DATABASE_ERROR: { code: 'DATABASE_ERROR', status: 500, message: 'Error al acceder a la base de datos' },

  // productos
  PRODUCT_NOT_FOUND: { code: 'PRODUCT_NOT_FOUND', status: 404, message: 'Producto no encontrado' },
  PRODUCT_MISSING_FIELDS: { code: 'PRODUCT_MISSING_FIELDS', status: 400, message: 'Faltan datos obligatorios del producto (title, price)' },
  PRODUCT_INVALID_PRICE: { code: 'PRODUCT_INVALID_PRICE', status: 400, message: 'El precio tiene que ser un numero mayor o igual a 0' },
  PRODUCT_INVALID_STOCK: { code: 'PRODUCT_INVALID_STOCK', status: 400, message: 'El stock tiene que ser un numero entero mayor o igual a 0' },
  PRODUCT_INVALID_STATUS: { code: 'PRODUCT_INVALID_STATUS', status: 400, message: 'El estado del producto no es valido' },

  // usuarios
  USER_NOT_FOUND: { code: 'USER_NOT_FOUND', status: 404, message: 'Usuario no encontrado' },
  USER_MISSING_FIELDS: { code: 'USER_MISSING_FIELDS', status: 400, message: 'Faltan datos obligatorios del usuario' },
  USER_EMAIL_EXISTS: { code: 'USER_EMAIL_EXISTS', status: 409, message: 'Ya existe un usuario con ese email' },
  USER_INVALID_ROLE: { code: 'USER_INVALID_ROLE', status: 400, message: 'El rol no es valido' },
  USER_ADMIN_DELETE: { code: 'USER_ADMIN_DELETE', status: 403, message: 'No se puede eliminar un administrador' },

  // mocks
  MOCK_INVALID_QTY: { code: 'MOCK_INVALID_QTY', status: 400, message: 'La cantidad (qty) tiene que ser un numero entero' },
  MOCK_NEGATIVE_QTY: { code: 'MOCK_NEGATIVE_QTY', status: 400, message: 'La cantidad (qty) no puede ser negativa ni 0' },
  MOCK_QTY_EXCEEDED: { code: 'MOCK_QTY_EXCEEDED', status: 400, message: 'La cantidad (qty) supera el maximo permitido' },
  MOCK_INVALID_COLLECTION: { code: 'MOCK_INVALID_COLLECTION', status: 400, message: 'La coleccion no es valida' },
  MOCK_MISSING_DEPENDENCY: { code: 'MOCK_MISSING_DEPENDENCY', status: 409, message: 'Faltan datos previos para generar esta coleccion' },
  MOCK_SEED_FAILED: { code: 'MOCK_SEED_FAILED', status: 500, message: 'Fallo la carga de datos de prueba en MongoDB' },
  MOCK_GENERATION_FAILED: { code: 'MOCK_GENERATION_FAILED', status: 500, message: 'Fallo la generacion de datos de prueba' }
})
