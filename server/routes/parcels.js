import express from 'express'
import parcelController from '../controllers/ParcelsController'
import { authenticate } from '../middleware/auth'

let router = express.Router();
router.use(express.json())

router.get('/',authenticate, parcelController.getAll)
router.get('/:id',authenticate, parcelController.getOne)
router.post('/',authenticate, parcelController.create)
router.patch('/:id/cancel',authenticate, parcelController.cancel)
router.patch('/:id/destination',authenticate, parcelController.changeDestination)
router.patch('/:id/currentlocation',authenticate, parcelController.changeCurrentLocation)
router.patch('/:id/status',authenticate, parcelController.changeStatus)

export default router;