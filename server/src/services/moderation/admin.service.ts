import { HttpError } from '../../errors/HttpError.js'
import { abuseReportRepository } from '../../repositories/abuseReport.repository.js'
import { cardRepository } from '../../repositories/card.repository.js'

export const adminService = {
    async listPendingCards() {
        const cards = await cardRepository.findPending()
        return cards.map(({ creator, ...card }) => ({ ...card, author: creator?.username }))
    },

    async listAbuses() {
        const rows = await abuseReportRepository.summary()
        return rows.sort((a, b) => b.count - a.count || b.lastAt.getTime() - a.lastAt.getTime())
    },

    async setCardStatus(cardId: number, status: 'approved' | 'rejected') {
        const { count } = await cardRepository.updatePlayerCardStatus(cardId, status)
        if (count === 0) throw new HttpError(404, 'Carte introuvable')
    },
}
