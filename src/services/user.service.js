import userRepository from '../repositories/user.repository.js'
import { ROLES } from '../constants/index.js'
import CustomError from '../errors/CustomError.js'
import { ERRORS } from '../errors/errors.dictionary.js'

class UserService {
  async getAll() {
    return await userRepository.getAll()
  }

  async getById(id) {
    const user = await userRepository.getById(id)
    if (!user) throw new CustomError(ERRORS.USER_NOT_FOUND, { id })
    return user
  }

  async create(data) {
    const { first_name, last_name, email, password } = data
    if (!first_name || !last_name || !email || !password) {
      throw new CustomError(ERRORS.USER_MISSING_FIELDS, {
        obligatorios: ['first_name', 'last_name', 'email', 'password']
      })
    }

    const existe = await userRepository.getByEmail(email)
    if (existe) throw new CustomError(ERRORS.USER_EMAIL_EXISTS, { email })

    // si no mandan rol queda como USER, si mandan uno que no existe es error
    if (data.role === undefined) {
      data.role = ROLES.USER
    } else {
      this.validarRol(data.role)
    }

    // TODO: hashear la password
    return await userRepository.create(data)
  }

  async update(id, data) {
    if (data.role !== undefined) this.validarRol(data.role)
    const actualizado = await userRepository.update(id, data)
    if (!actualizado) throw new CustomError(ERRORS.USER_NOT_FOUND, { id })
    return actualizado
  }

  async delete(id) {
    const user = await userRepository.getById(id)
    if (!user) throw new CustomError(ERRORS.USER_NOT_FOUND, { id })
    if (user.role === ROLES.ADMIN) throw new CustomError(ERRORS.USER_ADMIN_DELETE, { id })
    return await userRepository.delete(id)
  }

  validarRol(role) {
    if (!Object.values(ROLES).includes(role)) {
      throw new CustomError(ERRORS.USER_INVALID_ROLE, { recibido: role, permitidos: Object.values(ROLES) })
    }
  }
}

export default new UserService()
