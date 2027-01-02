import type { Rarity } from '../../types.js'
import { SELL_PRICE } from '../cards/coinLogic.js'

export const DELETION_DELAY_MS = 7 * 24 * 60 * 60 * 1000

export type OwnedCopies = { user_id: number, rarity: Rarity, quantity: number }

export function deletionDate(requestedAt: Date): Date {
    return new Date(requestedAt.getTime() + DELETION_DELAY_MS)
}

export function deletionCutoff(now: Date): Date {
    return new Date(now.getTime() - DELETION_DELAY_MS)
}

export function computeRefunds(copies: OwnedCopies[], deletedUserId: number): Map<number, number> {
    const refunds = new Map<number, number>()
    for (const { user_id, rarity, quantity } of copies) {
        if (user_id === deletedUserId) continue
        refunds.set(user_id, (refunds.get(user_id) ?? 0) + SELL_PRICE[rarity] * quantity)
    }
    return refunds
}