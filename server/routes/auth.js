import express from 'express'
import userController from '../controllers/UsersController'
import authRateLimiter from '../middleware/rateLimit'

const router = express.Router();
router.use(express.json())
router.use(authRateLimiter)

router.post('/signup', userController.signup)
router.post('/login', userController.login)

export default router