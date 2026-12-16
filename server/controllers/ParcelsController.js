import ParcelsService from '../services/parcels'
import HttpError from '../errors/HttpError'
import { asyncHandler } from '../middleware/errorHandler'

const currentUser = (req) => ({ id: req.user, isAdmin: Boolean(req.adminStatus) })

/** HTTP layer for parcel endpoints: parse the request, call a service, shape the response. */
const ParcelsController = {
  create: asyncHandler(async (req, res) => {
    const parcel = await ParcelsService.create(currentUser(req), req.body)
    res.status(201).json({ status: 201, message: 'New parcel added successfuly', data: parcel })
  }),

  getAll: asyncHandler(async (req, res) => {
    const parcels = await ParcelsService.list(currentUser(req))
    if (parcels.length === 0) return res.status(204).end()
    res.status(200).json({ status: 200, data: parcels })
  }),

  getOne: asyncHandler(async (req, res) => {
    const user = currentUser(req)
    const parcel = await ParcelsService.get(user, req.params.id)
    if (!parcel) {
      if (user.isAdmin) return res.status(204).end()
      throw HttpError.badRequest('You do not own such parcel delivery order')
    }
    res.status(200).json({ status: 200, data: parcel })
  }),

  cancel: asyncHandler(async (req, res) => {
    const parcel = await ParcelsService.cancel(currentUser(req), req.params.id)
    if (!parcel) throw HttpError.badRequest('Only parcel owners can cancel their delivery order')
    res.status(200).json({ status: 200, message: 'Your parcel delivery order has been cancelled ', data: parcel })
  }),

  changeDestination: asyncHandler(async (req, res) => {
    const parcel = await ParcelsService.changeDestination(currentUser(req), req.params.id, req.body)
    if (!parcel) return res.status(204).end()
    res.status(200).json({ status: 200, Message: 'The destination has been changed successfully ', data: parcel })
  }),

  changeCurrentLocation: asyncHandler(async (req, res) => {
    if (!req.adminStatus) return res.json({ Message: 'Only Admins can access this route' })
    const parcel = await ParcelsService.changeCurrentLocation(req.params.id, req.body)
    if (!parcel) return res.status(204).end()
    res.status(200).json({ status: 200, Message: 'The current location of the order has been updated successfully ', data: parcel })
  }),

  changeStatus: asyncHandler(async (req, res) => {
    if (!req.adminStatus) return res.json({ Message: 'Only Admins can access this route' })
    const parcel = await ParcelsService.changeStatus(req.params.id, req.body)
    if (!parcel) throw HttpError.badRequest('This parcel delivery order might have been cancelled or delivered')
    res.status(200).json({ status: 200, Message: 'The status of the parcel has been changed successfully ' })
  }),
}

export default ParcelsController
