import type { Request, Response } from 'express'
import { HttpError } from '../errors/HttpError.js'
import { deckService } from '../services/battle/deck.service.js'

export const deckController = {
    async get(_req: Request, res: Response) {
        res.json(await deckService.get(res.locals.userId))
    },

    async save(req: Request, res: Response) {
        const { cardIds } = req.body ?? {}

        if (!Array.isArray(cardIds)) throw new HttpError(400, 'Deck invalide')
        if (cardIds.some(id => !Number.isInteger(id))) throw new HttpError(400, 'Identifiant de carte invalide')

        res.json(await deckService.save(res.locals.userId, cardIds))
    },
}
