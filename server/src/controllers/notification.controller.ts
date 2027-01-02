import type { Request, Response } from 'express'
import { HttpError } from '../errors/HttpError.js'
import { notificationService } from '../services/social/notification.service.js'

export const notificationController = {
    async list(_req: Request, res: Response) {
        res.json(await notificationService.list(res.locals.userId))
    },

    async markRead(req: Request, res: Response) {
        const id = Number(req.params.id)
        if (!Number.isInteger(id)) throw new HttpError(400, 'Notification invalide')

        await notificationService.markRead(res.locals.userId, id)
        res.status(204).end()
    },

    async markAllRead(_req: Request, res: Response) {
        await notificationService.markAllRead(res.locals.userId)
        res.status(204).end()
    },
}
