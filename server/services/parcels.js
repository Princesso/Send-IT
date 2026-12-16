import Parcels from '../repositories/parcels'
import Users from '../repositories/users'
import { notifyParcelStatus } from './mailer'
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

  /** Only the owner can cancel, and only while the order is pending. */
  async cancel(user, id) {
    const parcel = await Parcels.cancel(id, user.id)
    if (!parcel && await Parcels.findByIdForOwner(id, user.id)) {
      throw HttpError.badRequest('Only pending parcel delivery orders can be cancelled')
    }
    return parcel
  },

  /** Only the owner can reroute, and only while the order is pending. */
  async changeDestination(user, id, body) {
    assertValid(destinationSchema(body))
    const parcel = await Parcels.changeDestination(id, user.id, body.toAddress)
    if (!parcel && await Parcels.findByIdForOwner(id, user.id)) {
      throw HttpError.badRequest('Only pending parcel delivery orders can change destination')
    }
    return parcel
  },

  changeCurrentLocation(id, body) {
    assertValid(currentLocationSchema(body))
    return Parcels.changeCurrentLocation(id, body.currentLocation)
  },

  async changeStatus(id, body) {
    assertValid(changeStatusSchema(body))
    const parcel = await Parcels.changeStatus(id, body.status)
    if (parcel) {
      // Notification failures must not fail the status update.
      try {
        const owner = await Users.findByParcelId(parcel.id)
        if (owner) await notifyParcelStatus(owner, parcel)
      } catch (error) {
        console.error('Could not notify the parcel owner:', error.message)
      }
    }
    return parcel
  },
}

export default ParcelsService
