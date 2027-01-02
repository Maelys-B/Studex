import { HttpError } from '../../errors/HttpError.js'
import { prisma } from '../../lib/prisma.js'
import { cardRepository } from '../../repositories/card.repository.js'
import { collectionRepository } from '../../repositories/collection.repository.js'
import { notificationRepository } from '../../repositories/notification.repository.js'
import type { Rarity } from '../../types.js'
import { planEvolution } from './evolutionLogic.js'

export const evolutionService = {
    async evolve(userId: number, cardId: number, rarity: Rarity) {
        return prisma.$transaction(async tx => {
            const card = await cardRepository.findForEvolution(tx, cardId)
            const owned = await collectionRepository.findOwned(tx, userId, cardId, rarity)
            if (!card || !owned) throw new HttpError(404, 'Carte absente de la collection')

            const plan = planEvolution({
                cardType: card.type,
                ownedRarity: rarity,
                ownedQuantity: owned.quantity,
                unlockedRarity: card.rarity,
            })
            if (typeof plan === 'string') throw new HttpError(400, plan)

            const { count } = await collectionRepository.removeCopies(tx, userId, cardId, plan.from, plan.removedFromStack)
            if (count === 0) throw new HttpError(409, 'Pas assez de doublons pour évoluer')
            await collectionRepository.deleteEmpty(tx, userId, cardId, plan.from)
            await collectionRepository.addCopies(tx, userId, cardId, plan.to, 1)

            const unlocked = plan.unlocksNewRarity
                && (await cardRepository.unlockRarity(tx, cardId, plan.from, plan.to)).count > 0

            if (unlocked && card.created_by !== null && card.created_by !== userId) {
                await notificationRepository.createRarityUnlocked(tx, {
                    userId: card.created_by, actorId: userId, cardId, rarity: plan.to,
                })
            }

            return { from: plan.from, to: plan.to, duplicatesSpent: plan.duplicatesSpent, unlocked }
        })
    },
}
