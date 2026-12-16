import express from 'express'
import parcelController from '../controllers/ParcelsController'
import { authenticate, requireAdmin } from '../middleware/auth'
import validateId from '../middleware/validateId'

const router = express.Router()
router.use(express.json())
router.param('id', validateId)
router.use(authenticate)

router.get('/', parcelController.getAll)
router.get('/:id', parcelController.getOne)
router.post('/', parcelController.create)
router.patch('/:id/cancel', parcelController.cancel)
router.patch('/:id/destination', parcelController.changeDestination)
router.patch('/:id/currentlocation', requireAdmin, parcelController.changeCurrentLocation)
router.patch('/:id/status', requireAdmin, parcelController.changeStatus)

export default router
