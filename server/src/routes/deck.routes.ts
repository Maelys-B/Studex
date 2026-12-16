import { Router } from 'express'
import verifyToken from '../middleware/verifyToken.js'
import requireCard from '../middleware/requireCard.js'
import { deckController } from '../controllers/deck.controller.js'

export const deckRouter = Router()
deckRouter.use(verifyToken, requireCard)

deckRouter.get('/', deckController.get)
deckRouter.put('/', deckController.save)
