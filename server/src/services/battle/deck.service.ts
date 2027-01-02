import { toBattleCards } from '../../battle/setup.js'
import { HttpError } from '../../errors/HttpError.js'
import { prisma } from '../../lib/prisma.js'
import { cardRepository } from '../../repositories/card.repository.js'
import { deckRepository } from '../../repositories/deck.repository.js'
import { DECK_SIZE, validateDeck } from '../../shared/deck.js'
import { toCard } from '../cards/card.service.js'

export const deckService = {
    async get(userId: number) {
        const deck = await deckRepository.findByUser(userId)
        return {
            size: DECK_SIZE,
            cards: deck ? deck.deckCards.map(entry => toCard(entry.card)) : [],
        }
    },

    async save(userId: number, cardIds: number[]) {
        const [owned, battleCards] = await Promise.all([
            cardRepository.findOwnedTypes(userId),
            cardRepository.findOwnedBattleCards(userId),
        ])

        const error = validateDeck(cardIds, owned)
        if (error) throw new HttpError(400, error)

        const usable = new Set(toBattleCards(battleCards).map(card => card.id))
        if (cardIds.some(id => !usable.has(id))) {
            throw new HttpError(409, 'Une carte du deck est inutilisable en combat')
        }

        await prisma.$transaction(async tx => {
            const deck = await deckRepository.upsert(tx, userId)
            await deckRepository.deleteCards(tx, deck.id)
            await deckRepository.addCards(tx, deck.id, cardIds)
        })

        return deckService.get(userId)
    },
}
