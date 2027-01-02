import type { Request, Response } from 'express'
import { HttpError } from '../errors/HttpError.js'
import { blockService } from '../services/social/block.service.js'

export const blockController = {
    async list(_req: Request, res: Response) {
        res.json(await blockService.list(res.locals.userId))
    },

    async block(req: Request, res: Response) {
        const targetId = req.body?.userId
        if (!Number.isInteger(targetId)) throw new HttpError(400, 'Joueur invalide')

        await blockService.block(res.locals.userId, targetId)
        res.status(204).end()
    },

    async unblock(req: Request, res: Response) {
        const targetId = Number(req.params.userId)
        if (!Number.isInteger(targetId)) throw new HttpError(404, 'Joueur bloqué introuvable')

        await blockService.unblock(res.locals.userId, targetId)
        res.status(204).end()
    },
}
