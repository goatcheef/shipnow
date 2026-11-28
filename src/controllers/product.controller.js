import productService from '../services/product.service.js'

// los errores no se responden aca, se pasan con next() al middleware de errores
class ProductController {
  async getAll(req, res, next) {
    try {
      const productos = await productService.getAll()
      res.status(200).json({ status: 'success', payload: productos })
    } catch (error) {
      next(error)
    }
  }

  async getById(req, res, next) {
    try {
      const producto = await productService.getById(req.params.pid)
      res.status(200).json({ status: 'success', payload: producto })
    } catch (error) {
      next(error)
    }
  }

  async create(req, res, next) {
    try {
      const producto = await productService.create(req.body)
      res.status(201).json({ status: 'success', payload: producto })
    } catch (error) {
      next(error)
    }
  }

  async update(req, res, next) {
    try {
      const producto = await productService.update(req.params.pid, req.body)
      res.status(200).json({ status: 'success', payload: producto })
    } catch (error) {
      next(error)
    }
  }

  async delete(req, res, next) {
    try {
      await productService.delete(req.params.pid)
      res.status(200).json({ status: 'success', message: 'Producto eliminado' })
    } catch (error) {
      next(error)
    }
  }
}

export default new ProductController()
