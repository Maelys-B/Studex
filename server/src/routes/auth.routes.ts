import { Router } from 'express'
import verifyToken from '../middleware/verifyToken.js'
import { authController } from '../controllers/auth.controller.js'

export const authRouter = Router()

authRouter.post('/register', authController.register)
authRouter.post('/login', authController.login)
authRouter.post('/verify-email', authController.verifyEmail)
authRouter.post('/resend-verification', authController.resendVerification)
authRouter.post('/forgot-password', authController.forgotPassword)
authRouter.post('/reset-password', authController.resetPassword)
authRouter.get('/profile', verifyToken, authController.profile)
