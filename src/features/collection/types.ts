import type { Card, Rarity } from '../boosters/types'

export type OwnedKey = `${number}-${Rarity}`

export const ownedKey = (card: { id: number, rarity: Rarity }): OwnedKey => `${card.id}-${card.rarity}`

export const parseOwnedKey = (key: OwnedKey) => {
    const [id, rarity] = key.split('-')
    return { cardId: Number(id), rarity: rarity as Rarity }
}

export type OwnedCard = Card & {
    quantity: number,
    obtained_at: string,
    can_report: boolean,
    sell_price: number,
    evolution: { to: Rarity, cost: number } | null
}

export type EvolutionResult = { from: Rarity, to: Rarity, duplicatesSpent: number, unlocked: boolean }