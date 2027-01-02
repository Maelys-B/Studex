import type { Request, Response } from 'express'
import { HttpError } from '../errors/HttpError.js'
import { isRarity } from '../services/cards/boosterLogic.js'
import { collectionService } from '../services/cards/collection.service.js'
import { evolutionService } from '../services/cards/evolution.service.js'

export const collectionController = {
    async list(_req: Request, res: Response) {
        res.json(await collectionService.list(res.locals.userId))
    },

    async sell(req: Request, res: Response) {
        const { cardId, rarity, count } = req.body ?? {}

        if (!Number.isInteger(cardId)) throw new HttpError(400, 'Identifiant de carte invalide')
        if (!isRarity(rarity)) throw new HttpError(400, 'Rareté invalide')
        if (!Number.isInteger(count) || count < 1) throw new HttpError(400, 'Nombre de cartes à vendre invalide')

        res.json(await collectionService.sell(res.locals.userId, cardId, rarity, count))
    },

    async evolve(req: Request, res: Response) {
        const { cardId, rarity } = req.body ?? {}

        if (!Number.isInteger(cardId)) throw new HttpError(400, 'Identifiant de carte invalide')
        if (!isRarity(rarity)) throw new HttpError(400, 'Rareté invalide')

        res.json(await evolutionService.evolve(res.locals.userId, cardId, rarity))
    },
}