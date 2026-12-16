import AuthService from '../services/auth'
import UsersService from '../services/users'
import HttpError from '../errors/HttpError'
import { asyncHandler } from '../middleware/errorHandler'

const forbidden = () => HttpError.forbidden('Only Admins can access this route')

/** HTTP layer for auth and user endpoints: parse the request, call a service, shape the response. */
const UsersController = {
  signup: asyncHandler(async (req, res) => {
    await AuthService.signup(req.body)
    res.status(200).json({ status: 200, message: 'User saved successfully' })
  }),

  login: asyncHandler(async (req, res) => {
    const token = await AuthService.login(req.body)
    res.status(200).json({ token, message: 'Login successful' })
  }),

  getAll: asyncHandler(async (req, res) => {
    if (!req.adminStatus) throw forbidden()
    const users = await UsersService.list()
    if (users.length === 0) return res.status(204).end()
    res.status(200).json({ status: 200, data: users })
  }),

  getOne: asyncHandler(async (req, res) => {
    if (!req.adminStatus) throw forbidden()
    const user = await UsersService.get(req.params.id)
    if (!user) return res.status(204).end()
    res.status(200).json({ status: 200, data: [user] })
  }),

  getUserParcels: asyncHandler(async (req, res) => {
    if (!req.adminStatus) throw forbidden()
    const parcels = await UsersService.parcelsOf(req.params.id)
    if (parcels.length === 0) throw HttpError.badRequest('User has no parcel delivery orders')
    res.status(200).json({ status: 200, data: parcels })
  }),

  makeAdmin: asyncHandler(async (req, res) => {
    if (!req.adminStatus) throw forbidden()
    const user = await UsersService.makeAdmin(req.params.id)
    if (!user) return res.status(204).end()
    res.status(200).json({ status: 200, Message: 'The user has been made an Admin successfully ' })
  }),
}

export default UsersController
