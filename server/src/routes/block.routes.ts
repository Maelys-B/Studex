import { Router } from 'express'
import verifyToken from '../middleware/verifyToken.js'
import { blockController } from '../controllers/block.controller.js'

export const blockRouter = Router()
blockRouter.use(verifyToken)

blockRouter.get('/', blockController.list)
blockRouter.post('/', blockController.block)
blockRouter.delete('/:userId', blockController.unblock)
