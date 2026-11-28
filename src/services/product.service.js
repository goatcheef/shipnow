import productRepository from '../repositories/product.repository.js'
import { PRODUCT_STATUS } from '../constants/index.js'
import CustomError from '../errors/CustomError.js'
import { ERRORS } from '../errors/errors.dictionary.js'

class ProductService {
  async getAll() {
    const productos = await productRepository.getAll()
    // regla de negocio: solo mostramos los que tienen stock
    return productos.filter((p) => p.stock > 0)
  }

  async getById(id) {
    const producto = await productRepository.getById(id)
    if (!producto) throw new CustomError(ERRORS.PRODUCT_NOT_FOUND, { id })
    return producto
  }

  async create(data) {
    if (!data.title || data.price === undefined) {
      throw new CustomError(ERRORS.PRODUCT_MISSING_FIELDS)
    }
    this.validarPrecioYStock(data)

    data.status = this.calcularEstado(data.stock ?? 0)
    return await productRepository.create(data)
  }

  async update(id, data) {
    this.validarPrecioYStock(data)

    // el estado no se manda a mano, sale del stock
    if (data.status !== undefined && !Object.values(PRODUCT_STATUS).includes(data.status)) {
      throw new CustomError(ERRORS.PRODUCT_INVALID_STATUS, { permitidos: Object.values(PRODUCT_STATUS) })
    }
    if (data.stock !== undefined) {
      data.status = this.calcularEstado(data.stock)
    }

    const actualizado = await productRepository.update(id, data)
    if (!actualizado) throw new CustomError(ERRORS.PRODUCT_NOT_FOUND, { id })
    return actualizado
  }

  async delete(id) {
    const borrado = await productRepository.delete(id)
    if (!borrado) throw new CustomError(ERRORS.PRODUCT_NOT_FOUND, { id })
    return borrado
  }

  validarPrecioYStock(data) {
    if (data.price !== undefined && (typeof data.price !== 'number' || data.price < 0)) {
      throw new CustomError(ERRORS.PRODUCT_INVALID_PRICE, { recibido: data.price })
    }
    if (data.stock !== undefined && (!Number.isInteger(data.stock) || data.stock < 0)) {
      throw new CustomError(ERRORS.PRODUCT_INVALID_STOCK, { recibido: data.stock })
    }
  }

  calcularEstado(stock) {
    return stock > 0 ? PRODUCT_STATUS.AVAILABLE : PRODUCT_STATUS.OUT_OF_STOCK
  }
}

export default new ProductService()
