import Users from '../repositories/users'
import Parcels from '../repositories/parcels'

/** Admin-facing user management. */
const UsersService = {
  list: () => Users.findAll(),
  get: (id) => Users.findById(id),
  parcelsOf: (id) => Parcels.findByOwner(id),
  makeAdmin: (id) => Users.makeAdmin(id),
}

export default UsersService
