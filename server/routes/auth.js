import express from 'express'
import userController from '../controllers/UsersController'

let router = express.Router();
router.use(express.json())

router.post('/signup', userController.signup)
router.post('/login', userController.login)

export default router