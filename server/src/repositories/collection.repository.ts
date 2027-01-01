import { prisma, type Db } from '../lib/prisma.js'
import type { Rarity } from '../types.js'

export const collectionRepository = {
    findByUser(userId: number) {
        return prisma.userCard.findMany({
            where: { user_id: userId },
            include: { card: { include: { attacks: { orderBy: { slot: 'asc' } } } } },
            orderBy: { obtained_at: 'desc' },
        })
    },

    findOwned(db: Db, userId: number, cardId: number, rarity: Rarity) {
        return db.userCard.findUnique({
            where: { user_id_card_id_rarity: { user_id: userId, card_id: cardId, rarity } },
            select: { quantity: true },
        })
    },

    findQuantities(db: Db, userId: number, cardIds: number[]) {
        return db.userCard.findMany({
            where: { user_id: userId, card_id: { in: cardIds } },
            select: { card_id: true, rarity: true, quantity: true },
        })
    },

    findCopiesOfCard(db: Db, cardId: number) {
        return db.userCard.findMany({
            where: { card_id: cardId },
            select: { user_id: true, rarity: true, quantity: true },
        })
    },

    deleteCopiesOfCard(db: Db, cardId: number) {
        return db.userCard.deleteMany({ where: { card_id: cardId } })
    },

    removeCopies(db: Db, userId: number, cardId: number, rarity: Rarity, count: number) {
        return db.userCard.updateMany({
            where: { user_id: userId, card_id: cardId, rarity, quantity: { gte: count } },
            data: { quantity: { decrement: count } },
        })
    },

    addCopies(db: Db, userId: number, cardId: number, rarity: Rarity, count: number) {
        return db.userCard.upsert({
            where: { user_id_card_id_rarity: { user_id: userId, card_id: cardId, rarity } },
            create: { user_id: userId, card_id: cardId, rarity, quantity: count },
            update: { quantity: { increment: count } },
        })
    },

    deleteEmpty(db: Db, userId: number, cardId: number, rarity: Rarity) {
        return db.userCard.deleteMany({ where: { user_id: userId, card_id: cardId, rarity, quantity: 0 } })
    },
}
