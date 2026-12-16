import express from 'express'
import { authenticate } from '../middleware/auth'
import UsersFromDatabase from '../controllers/UsersController'

let router = express.Router();
router.use(express.json())

router.get('/', authenticate,UsersFromDatabase.getAll);
router.get('/:id',authenticate,UsersFromDatabase.getOne);
router.get('/:id/parcels',authenticate,UsersFromDatabase.getUserParcels )
router.post('/:id/makeadmin',authenticate,UsersFromDatabase.makeAdmin)

export default router;