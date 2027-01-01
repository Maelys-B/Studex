import { prisma, type Db } from '../lib/prisma.js'
import type { Rarity } from '../types.js'

export type RarityUnlocked = { userId: number, actorId: number, cardId: number, rarity: Rarity }

export const notificationRepository = {
    createRarityUnlocked(db: Db, { userId, actorId, cardId, rarity }: RarityUnlocked) {
        return db.notification.create({
            data: { user_id: userId, type: 'rarity_unlocked', actor_id: actorId, card_id: cardId, rarity },
        })
    },

    createCardRefunds(db: Db, refunds: Map<number, number>) {
        return db.notification.createMany({
            data: [...refunds].map(([userId, coins]) => ({ user_id: userId, type: 'card_refunded' as const, coins })),
        })
    },

    findLatest(userId: number, limit: number) {
        return prisma.notification.findMany({
            where: { user_id: userId },
            select: {
                id: true, type: true, rarity: true, coins: true, is_read: true, created_at: true,
                actor: { select: { id: true, username: true } },
                card: { select: { id: true, name: true } },
            },
            orderBy: { created_at: 'desc' },
            take: limit,
        })
    },

    countUnread(userId: number) {
        return prisma.notification.count({ where: { user_id: userId, is_read: false } })
    },

    markRead(userId: number, id: number) {
        return prisma.notification.updateMany({ where: { id, user_id: userId }, data: { is_read: true } })
    },

    markAllRead(userId: number) {
        return prisma.notification.updateMany({ where: { user_id: userId, is_read: false }, data: { is_read: true } })
    },
}
