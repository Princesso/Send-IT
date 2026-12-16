import ParcelsRepository from '../repositories/parcels'
import dotenv from 'dotenv'
import Helper from '../helpers/helper'
import {
  createParcelsSchema,
  destinationSchema,
  changeCurrentLocation,
  currentLocationSchema,
  changeStatusSchema
} from '../helpers/validator'

dotenv.config();

class Parcels {
  static create(req, res) {
    let newOrder = {
      placedBy: req.user,
      weight: req.body.weight,
      weightmetric: 'kg',
      sentOn: new Date(),
      status: 'pending',
      fromAddress: req.body.fromAddress,
      toAddress: req.body.toAddress,
      currentLocation: req.body.fromAddress,
      itemName: req.body.itemName,
      recipient: req.body.recipientName
    };

    const fieldError = createParcelsSchema(newOrder)
    if(fieldError) {
      return res.status(400).json({"status": res.statusCode, "message": fieldError});
    }

    ParcelsRepository.create(newOrder)
    .then((parcel) => {
      if(!parcel) {
        return res.status(500).json({ "status": res.statusCode, "Message": 'An error occured while trying to save your order ensure that weight is a valid number and Address are not empty'})
      } else {
        return res.status(201).json({"status": res.statusCode, "message": "New parcel added successfuly", "data": parcel});
      }
    })
    .catch((error) => {
      res.status(500).json({ "status": res.statusCode, "error": `An error occured while trying to save your order ${error}`})
    })
  }

  static getAll(req, res) {
      if(!req.adminStatus) {
        ParcelsRepository.findByOwner(req.user)
        .then((parcels) => {
          if(parcels.length === 0) {
            return res.status(204).json({ "status": res.statusCode, "error": 'You have not created any parcels'})
          } else {
            res.status(200).json({"status": res.statusCode, "data": parcels});
          }
        })
        .catch((error) => {
          res.status(500).json({ "status": res.statusCode, "error": "Could not get parcels from database"})
        })

      } else {
        ParcelsRepository.findAll()
        .then((parcels) => {
          if(parcels.length === 0) {
            return res.status(204).json({ "status": res.statusCode, "error": 'No Parcels'})
          } else {
            res.status(200).json({"status": res.statusCode, "data": parcels});
          }
        })
        .catch((error) => {
          res.status(500).json({ "status": res.statusCode, "error": "Could not get parcels from database"})
        })
      }
    }

    static getOne(req, res) {
     let id = req.params.id
    if (!req.adminStatus) {
      ParcelsRepository.findByIdForOwner(id, req.user)
        .then((parcel) => {
          if(!parcel) {
            return res.status(400).json({ "status": res.statusCode, "error": 'You do not own such parcel delivery order'})
          } else {
            res.status(200).json({"status": res.statusCode, "data": parcel});
          }
        })
        .catch((error) => {
          res.status(500).json({ "status": res.statusCode, "error": "Could not get parcels from database"})
        })
      
    } else {
      ParcelsRepository.findById(id)
        .then((parcel) => {
          if(!parcel) {
            return res.status(204).json({ "status": res.statusCode, "error": 'No such parcel'})
          } else {
            res.status(200).json({"status": res.statusCode, "data": parcel});
          }
        })
        .catch((error) => {
          res.status(500).json({ "status": res.statusCode, "error": "Could not get parcels from database"})
        })
    }
   }

  static cancel(req, res) {
    const id = req.params.id;
    ParcelsRepository.cancel(id, req.user)
        .then((parcel) => {
          if(!parcel) {
            return res.status(400).json({ "status": 400, "error": 'Only parcel owners can cancel their delivery order'})
          } else {
           return res.status(200).json({"status": 200, "message": "Your parcel delivery order has been cancelled ", "data": parcel });
          }
        })
        .catch((error) => {
          return res.status(500).json({ "status": 500, "error": "Could not get parcels from database"})
        })
  }

  static changeDestination(req, res) {
    const id = req.params.id;
    const fieldError = destinationSchema(req.body)
    if(fieldError) {
      return res.status(400).json({ "status": 400, "error": fieldError})
    }
    const newDestination = req.body.toAddress
    ParcelsRepository.changeDestination(id, req.user, newDestination)
    .then((parcel) => {
      if(!parcel) {
        return res.status(204).json({ "status": 204, "error": 'Only parcel owners can change order destination'})
      } else {
        return res.status(200).json({"status": 200, "Message": "The destination has been changed successfully ", "data": parcel});
      }
    })
    .catch((error) => {
      return res.status(500).json({ "status": 500, "error": "An error ocurred while trying to change the parcel Destination"})
    })
  }

  static changeCurrentLocation(req, res) {
    if (req.adminStatus) {
      const id = req.params.id;
      
      const fieldError = currentLocationSchema(req.body)
      if(fieldError) {
        return res.status(400).json({ "status": 400, "error": fieldError})

      }
      const currentLocation = req.body.currentLocation
      ParcelsRepository.changeCurrentLocation(id, currentLocation)
      .then((parcel) => {
        if(!parcel) {
          return res.status(204).json({ "status": 204, "error": 'No such parcel'})
        } else {
          res.status(200).json({"status": 200, "Message": "The current location of the order has been updated successfully ", "data": parcel });
        }
    })
    .catch((error) => {
      res.status(500).json({ "status": 500, "error": "Could not find the parcel in database"})
    })
  } else {
    res.json({"Message": "Only Admins can access this route"})
  }
}

static changeStatus(req, res) {
  if (req.adminStatus) {
    const id = req.params.id;

    const fieldError = changeStatusSchema(req.body)
    if(fieldError) {
      return res.status(400).json({ "status": res.statusCode, "error": fieldError})
    }
    const status = req.body.status
    ParcelsRepository.changeStatus(id, status)
  .then((parcel) => {
    if(!parcel) {
      return res.status(400).json({ "status": 400, "error": 'This parcel delivery order might have been cancelled or delivered'})
    } else {
      Helper.sendEmail()
      res.status(200).json({"status": 200, "Message": "The status of the parcel has been changed successfully "});
    }
  })
  .catch((error) => {
    res.status(500).json({ "status": 500, "error": "Could not find the parcel in database"})
  })
} else {
    res.json({"Message": "Only Admins can access this route"})
  }
}
}

export default Parcels;