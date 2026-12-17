import { prisma, type Db } from '../lib/prisma.js'
import type { Prisma } from '../generated/prisma/client.js'

const orderedAttacks = { orderBy: { slot: 'asc' } } satisfies Prisma.Card$attacksArgs

export const deckRepository = {
    findByUser(userId: number) {
        return prisma.deck.findUnique({
            where: { user_id: userId },
            include: {
                deckCards: {
                    include: { card: { include: { attacks: orderedAttacks } } },
                    orderBy: { card_id: 'asc' },
                },
            },
        })
    },

    findCardIds(userId: number) {
        return prisma.deckCard.findMany({
            where: { deck: { user_id: userId } },
            select: { card_id: true },
        })
    },

    upsert(db: Db, userId: number) {
        return db.deck.upsert({
            where: { user_id: userId },
            create: { user_id: userId },
            update: {},
            select: { id: true },
        })
    },

    deleteCards(db: Db, deckId: number) {
        return db.deckCard.deleteMany({ where: { deck_id: deckId } })
    },

    addCards(db: Db, deckId: number, cardIds: number[]) {
        return db.deckCard.createMany({ data: cardIds.map(card_id => ({ deck_id: deckId, card_id })) })
    },
}
