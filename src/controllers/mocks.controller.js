import mocksService from '../services/mocks.service.js'

class MocksController {
  getUsers(req, res, next) {
    try {
      res.status(200).json(mocksService.getUsers(req.query.qty))
    } catch (error) {
      next(error)
    }
  }

  getRepartidores(req, res, next) {
    try {
      res.status(200).json(mocksService.getRepartidores(req.query.qty))
    } catch (error) {
      next(error)
    }
  }

  getOrders(req, res, next) {
    try {
      res.status(200).json(mocksService.getOrders(req.query.qty))
    } catch (error) {
      next(error)
    }
  }

  getDeliveries(req, res, next) {
    try {
      res.status(200).json(mocksService.getDeliveries(req.query.qty))
    } catch (error) {
      next(error)
    }
  }

  async seed(req, res, next) {
    try {
      const coleccion = req.query.coleccion || 'usuarios'
      const resultado = await mocksService.seed(coleccion, req.query.qty)
      res.status(201).json(resultado)
    } catch (error) {
      next(error)
    }
  }
}

export default new MocksController()
