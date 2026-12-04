import { Router } from 'express'
import verifyToken from '../middleware/verifyToken.js'
import { notificationController } from '../controllers/notification.controller.js'

export const notificationRouter = Router()
notificationRouter.use(verifyToken)

notificationRouter.get('/', notificationController.list)
notificationRouter.post('/read-all', notificationController.markAllRead)
notificationRouter.post('/:id/read', notificationController.markRead)
