import CustomError from '../errors/CustomError.js'
import { ERRORS } from '../errors/errors.dictionary.js'
import config from '../config/env.config.js'

// pasa cualquier error que llegue a un CustomError, asi todas las respuestas salen iguales
const normalizarError = (err) => {
  if (err instanceof CustomError) return err

  // id de mongo mal formado
  if (err.name === 'CastError') {
    return new CustomError(ERRORS.INVALID_ID, { campo: err.path, valor: err.value })
  }

  // validaciones del schema de mongoose
  if (err.name === 'ValidationError') {
    const campos = Object.values(err.errors).map((e) => ({ campo: e.path, mensaje: e.message }))
    return new CustomError(ERRORS.VALIDATION_ERROR, campos)
  }

  // clave duplicada (por ej. email unique)
  if (err.code === 11000) {
    return new CustomError(ERRORS.USER_EMAIL_EXISTS, err.keyValue)
  }

  // body con json roto
  if (err.type === 'entity.parse.failed') {
    return new CustomError(ERRORS.INVALID_JSON)
  }

  if (err.name && err.name.startsWith('Mongo')) {
    return new CustomError(ERRORS.DATABASE_ERROR)
  }

  return new CustomError(ERRORS.INTERNAL_ERROR)
}

export const errorHandler = (err, req, res, next) => {
  const error = normalizarError(err)

  // los 500 los logueamos para poder ver que paso
  if (error.status >= 500) {
    console.error(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ->`, err)
  }

  const respuesta = {
    status: 'error',
    error: {
      code: error.code,
      message: error.message,
      details: error.details
    },
    path: req.originalUrl,
    timestamp: new Date().toISOString()
  }

  // en desarrollo mostramos el error original para debuggear
  if (config.nodeEnv === 'development' && error.status >= 500) {
    respuesta.error.original = err.message
  }

  res.status(error.status).json(respuesta)
}

export const notFoundHandler = (req, res, next) => {
  next(new CustomError(ERRORS.ROUTE_NOT_FOUND, { metodo: req.method, ruta: req.originalUrl }))
}
