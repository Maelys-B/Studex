import { HttpError } from '../../errors/HttpError.js'
import { isUniqueViolation, prisma } from '../../lib/prisma.js'
import { blockRepository } from '../../repositories/block.repository.js'
import { friendshipRepository } from '../../repositories/friendship.repository.js'
import { tradeRepository } from '../../repositories/trade.repository.js'
import { userRepository } from '../../repositories/user.repository.js'
import { hiddenUserIds } from './blockLogic.js'

export const blockService = {
    async block(userId: number, targetId: number) {
        if (targetId === userId) throw new HttpError(400, 'Tu ne peux pas te bloquer toi-même')
        if (!(await userRepository.findUsername(targetId))) throw new HttpError(404, 'Joueur introuvable')

        try {
            await prisma.$transaction(async tx => {
                await blockRepository.create(tx, userId, targetId)
                await friendshipRepository.deleteAnyBetween(tx, userId, targetId)
                await tradeRepository.cancelAllBetween(tx, userId, targetId)
            })
        } catch (err) {
            if (isUniqueViolation(err)) throw new HttpError(409, 'Tu bloques déjà ce joueur')
            throw err
        }
    },

    async unblock(userId: number, targetId: number) {
        const { count } = await blockRepository.delete(userId, targetId)
        if (count === 0) throw new HttpError(404, 'Joueur bloqué introuvable')
    },

    async list(userId: number) {
        const blocks = await blockRepository.findBlockedBy(userId)
        return blocks.map(b => b.blocked)
    },

    async hiddenIds(userId: number): Promise<Set<number>> {
        return hiddenUserIds(userId, await blockRepository.findLinksOf(userId))
    },
}
