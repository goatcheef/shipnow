import { fakerES as faker } from '@faker-js/faker'
import userRepository from '../repositories/user.repository.js'
import orderRepository from '../repositories/order.repository.js'
import deliveryRepository from '../repositories/delivery.repository.js'
import { ROLES, ORDER_STATUS } from '../constants/index.js'
import CustomError from '../errors/CustomError.js'
import { ERRORS } from '../errors/errors.dictionary.js'
import { generarUsuario, generarPedido, generarEntrega, idFalso } from '../utils/mocking.js'

const MAX_QTY = 100

class MocksService {
  validarQty(qty) {
    // si no mandan qty usamos 10
    if (qty === undefined || qty === '') return 10

    const n = Number(qty)
    if (!Number.isInteger(n)) throw new CustomError(ERRORS.MOCK_INVALID_QTY, { recibido: qty })
    if (n <= 0) throw new CustomError(ERRORS.MOCK_NEGATIVE_QTY, { recibido: n })
    if (n > MAX_QTY) throw new CustomError(ERRORS.MOCK_QTY_EXCEEDED, { recibido: n, maximo: MAX_QTY })
    return n
  }

  // envuelve la generacion por si faker falla
  generar(fn) {
    try {
      return fn()
    } catch (error) {
      throw new CustomError(ERRORS.MOCK_GENERATION_FAILED, { motivo: error.message })
    }
  }

  // envuelve el insert en mongo para devolver un error controlado
  async insertar(repository, datos, coleccion) {
    try {
      return { insertados: await repository.insertMany(datos), coleccion }
    } catch (error) {
      throw new CustomError(ERRORS.MOCK_SEED_FAILED, { coleccion, motivo: error.message })
    }
  }

  // ---------- solo generar (no guarda nada) ----------

  getUsers(qty) {
    const n = this.validarQty(qty)
    return this.generar(() => {
      const users = []
      for (let i = 0; i < n; i++) {
        // la mayoria clientes, algunos repartidores
        const role = faker.helpers.arrayElement([ROLES.USER, ROLES.USER, ROLES.REPARTIDOR])
        users.push(generarUsuario(role))
      }
      return users
    })
  }

  getRepartidores(qty) {
    const n = this.validarQty(qty)
    return this.generar(() => {
      const repartidores = []
      for (let i = 0; i < n; i++) repartidores.push(generarUsuario(ROLES.REPARTIDOR))
      return repartidores
    })
  }

  getOrders(qty) {
    const n = this.validarQty(qty)
    return this.generar(() => {
      const orders = []
      for (let i = 0; i < n; i++) {
        const order = generarPedido(idFalso())
        order._id = idFalso()
        orders.push(order)
      }
      return orders
    })
  }

  getDeliveries(qty) {
    // generamos pedidos y les armamos la entrega
    const orders = this.getOrders(qty)
    return orders.map((order) => {
      const tieneRepartidor = order.status !== ORDER_STATUS.PENDIENTE
      return generarEntrega(order, tieneRepartidor ? idFalso() : null)
    })
  }

  // ---------- generar e insertar en mongo ----------

  async seed(coleccion, qty) {
    const n = this.validarQty(qty)

    switch (coleccion) {
      case 'usuarios':
        return await this.insertar(userRepository, this.getUsers(n), coleccion)

      case 'repartidores':
        return await this.insertar(userRepository, this.getRepartidores(n), coleccion)

      case 'pedidos': {
        // los pedidos tienen que ser de usuarios que existan
        const clientes = await userRepository.getByRole(ROLES.USER)
        if (clientes.length === 0) {
          throw new CustomError(ERRORS.MOCK_MISSING_DEPENDENCY, { necesita: 'usuarios', sugerencia: 'POST /api/mocks/seed?coleccion=usuarios' })
        }

        const pedidos = []
        for (let i = 0; i < n; i++) {
          const cliente = faker.helpers.arrayElement(clientes)
          pedidos.push(generarPedido(cliente._id))
        }
        return await this.insertar(orderRepository, pedidos, coleccion)
      }

      case 'entregas': {
        const pedidos = await orderRepository.getIds()
        const repartidores = await userRepository.getByRole(ROLES.REPARTIDOR)
        if (pedidos.length === 0) {
          throw new CustomError(ERRORS.MOCK_MISSING_DEPENDENCY, { necesita: 'pedidos', sugerencia: 'POST /api/mocks/seed?coleccion=pedidos' })
        }

        const entregas = faker.helpers.arrayElements(pedidos, Math.min(n, pedidos.length)).map((pedido) => {
          // si esta pendiente o no hay repartidores queda sin asignar
          let repartidorId = null
          if (pedido.status !== ORDER_STATUS.PENDIENTE && repartidores.length > 0) {
            repartidorId = faker.helpers.arrayElement(repartidores)._id
          }
          return generarEntrega(pedido, repartidorId)
        })
        return await this.insertar(deliveryRepository, entregas, coleccion)
      }

      default:
        throw new CustomError(ERRORS.MOCK_INVALID_COLLECTION, {
          recibido: coleccion,
          permitidas: ['usuarios', 'repartidores', 'pedidos', 'entregas']
        })
    }
  }
}

export default new MocksService()
