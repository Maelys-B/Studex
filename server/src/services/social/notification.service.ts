import { HttpError } from '../../errors/HttpError.js'
import { notificationRepository } from '../../repositories/notification.repository.js'

const LATEST_LIMIT = 30

export const notificationService = {
    async list(userId: number) {
        const [items, unread] = await Promise.all([
            notificationRepository.findLatest(userId, LATEST_LIMIT),
            notificationRepository.countUnread(userId),
        ])
        return { unread, items }
    },

    async markRead(userId: number, id: number) {
        const { count } = await notificationRepository.markRead(userId, id)
        if (count === 0) throw new HttpError(404, 'Notification introuvable')
    },

    async markAllRead(userId: number) {
        await notificationRepository.markAllRead(userId)
    },
}
