import Parcels from '../repositories/parcels'
import Helper from '../helpers/helper'
import HttpError from '../errors/HttpError'
import {
  createParcelsSchema,
  destinationSchema,
  currentLocationSchema,
  changeStatusSchema
} from '../helpers/validator'

const assertValid = (fieldError) => {
  if (fieldError) throw HttpError.badRequest(fieldError)
}

/** Parcel delivery orders. `user` is `{ id, isAdmin }` from the auth middleware. */
const ParcelsService = {
  async create(user, body) {
    const order = {
      placedBy: user.id,
      weight: body.weight,
      weightmetric: 'kg',
      sentOn: new Date(),
      status: 'pending',
      fromAddress: body.fromAddress,
      toAddress: body.toAddress,
      currentLocation: body.fromAddress,
      itemName: body.itemName,
      recipient: body.recipientName,
    }
    assertValid(createParcelsSchema(order))
    return Parcels.create(order)
  },

  list(user) {
    return user.isAdmin ? Parcels.findAll() : Parcels.findByOwner(user.id)
  },

  get(user, id) {
    return user.isAdmin ? Parcels.findById(id) : Parcels.findByIdForOwner(id, user.id)
  },

  cancel(user, id) {
    return Parcels.cancel(id, user.id)
  },

  changeDestination(user, id, body) {
    assertValid(destinationSchema(body))
    return Parcels.changeDestination(id, user.id, body.toAddress)
  },

  changeCurrentLocation(id, body) {
    assertValid(currentLocationSchema(body))
    return Parcels.changeCurrentLocation(id, body.currentLocation)
  },

  async changeStatus(id, body) {
    assertValid(changeStatusSchema(body))
    const parcel = await Parcels.changeStatus(id, body.status)
    if (parcel) Helper.sendEmail()
    return parcel
  },
}

export default ParcelsService
