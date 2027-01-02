import bcrypt from 'bcryptjs'
import { HttpError } from '../../errors/HttpError.js'
import { prisma } from '../../lib/prisma.js'
import { connections } from '../../realtime/connection.js'
import { cardRepository } from '../../repositories/card.repository.js'
import { collectionRepository } from '../../repositories/collection.repository.js'
import { notificationRepository } from '../../repositories/notification.repository.js'
import { tradeRepository } from '../../repositories/trade.repository.js'
import { userRepository } from '../../repositories/user.repository.js'
import { computeRefunds, deletionCutoff, deletionDate } from './accountDeletionLogic.js'

const DELETE_TIMEOUT_MS = 30000

async function deleteAccount(userId: number, cutoff: Date) {
    await prisma.$transaction(async tx => {
        const card = await cardRepository.findIdByCreator(tx, userId)
        if (card) {
            await tradeRepository.cancelAllWithCard(tx, card.id)

            const refunds = computeRefunds(await collectionRepository.findCopiesOfCard(tx, card.id), userId)
            for (const [ownerId, amount] of refunds) {
                await userRepository.addCoins(tx, ownerId, amount)
            }
            await notificationRepository.createCardRefunds(tx, refunds)

            await collectionRepository.deleteCopiesOfCard(tx, card.id)
            await cardRepository.delete(tx, card.id)
        }

        const { count } = await userRepository.deleteIfDue(tx, userId, cutoff)
        if (count === 0) throw new Error('Suppression annulée entre-temps')
    }, { isolationLevel: 'Serializable', timeout: DELETE_TIMEOUT_MS })
}

export const accountDeletionService = {
    async request(userId: number, password: string) {
        const user = await userRepository.findPassword(userId)
        if (!user || !(await bcrypt.compare(password, user.password))) {
            throw new HttpError(401, 'Identifiants incorrects')
        }

        const now = new Date()
        await userRepository.requestDeletion(userId, now)
        connections.disconnect(userId)
        return { deletionDate: deletionDate(now) }
    },

    async deleteDueAccounts(now = new Date()) {
        const cutoff = deletionCutoff(now)
        let deleted = 0

        for (const { id } of await userRepository.findDueForDeletion(cutoff)) {
            try {
                await deleteAccount(id, cutoff)
                deleted++
            } catch (err) {
                console.error('Compte non supprimé, nouvel essai au prochain passage :', err instanceof Error ? err.message : err)
            }
        }
        return deleted
    },
}
