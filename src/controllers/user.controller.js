import userService from '../services/user.service.js'

// los errores no se responden aca, se pasan con next() al middleware de errores
class UserController {
  async getAll(req, res, next) {
    try {
      const users = await userService.getAll()
      res.status(200).json({ status: 'success', payload: users })
    } catch (error) {
      next(error)
    }
  }

  async getById(req, res, next) {
    try {
      const user = await userService.getById(req.params.uid)
      res.status(200).json({ status: 'success', payload: user })
    } catch (error) {
      next(error)
    }
  }

  async create(req, res, next) {
    try {
      const user = await userService.create(req.body)
      res.status(201).json({ status: 'success', payload: user })
    } catch (error) {
      next(error)
    }
  }

  async update(req, res, next) {
    try {
      const user = await userService.update(req.params.uid, req.body)
      res.status(200).json({ status: 'success', payload: user })
    } catch (error) {
      next(error)
    }
  }

  async delete(req, res, next) {
    try {
      await userService.delete(req.params.uid)
      res.status(200).json({ status: 'success', message: 'Usuario eliminado' })
    } catch (error) {
      next(error)
    }
  }
}

export default new UserController()
