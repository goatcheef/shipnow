// error propio de la app, siempre se crea a partir de un error del diccionario
export default class CustomError extends Error {
  constructor(errorDef, details = null) {
    super(errorDef.message)
    this.name = 'CustomError'
    this.code = errorDef.code
    this.status = errorDef.status
    this.details = details
  }
}
