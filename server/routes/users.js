import express from 'express'
import { authenticate, requireAdmin } from '../middleware/auth'
import validateId from '../middleware/validateId'
import UsersController from '../controllers/UsersController'

const router = express.Router()
router.use(express.json())
router.param('id', validateId)
// Every users endpoint is admin-only.
router.use(authenticate, requireAdmin)

router.get('/', UsersController.getAll)
router.get('/:id', UsersController.getOne)
router.get('/:id/parcels', UsersController.getUserParcels)
router.post('/:id/makeadmin', UsersController.makeAdmin)

export default router
