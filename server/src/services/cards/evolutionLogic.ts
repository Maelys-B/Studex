import type { CardKind, Rarity } from '../../types.js'
import { RARITY_RANK } from './boosterLogic.js'

export const EVOLUTION_COST: Record<Exclude<Rarity, 'legendary'>, number> = {
    common: 5,
    uncommon: 4,
    rare: 3,
    epic: 2
}

const NEXT_RARITY: Record<Rarity, Rarity | null> = {
    common: 'uncommon',
    uncommon: 'rare',
    rare: 'epic',
    epic: 'legendary',
    legendary: null
}

export function nextEvolution(cardType: CardKind, rarity: Rarity): { to: Rarity, cost: number } | null {
    const to = NEXT_RARITY[rarity]
    if (cardType !== 'student' || to === null) return null
    return { to, cost: EVOLUTION_COST[rarity as Exclude<Rarity, 'legendary'>] }
}

export type EvolutionInput = {
    cardType: CardKind,
    ownedRarity: Rarity,
    ownedQuantity: number,
    unlockedRarity: Rarity
}

export type EvolutionPlan = {
    from: Rarity,
    to: Rarity,
    duplicatesSpent: number,
    removedFromStack: number,
    unlocksNewRarity: boolean
}

export function planEvolution(input: EvolutionInput): EvolutionPlan | string {
    if (input.cardType !== 'student') return 'Seules les cartes étudiantes peuvent évoluer'

    const to = NEXT_RARITY[input.ownedRarity]
    if (to === null) return 'Cette carte est déjà légendaire'

    const cost = EVOLUTION_COST[input.ownedRarity as Exclude<Rarity, 'legendary'>]
    const duplicates = input.ownedQuantity - 1
    if (duplicates < cost) return `Il faut ${cost} doublons pour évoluer, tu en as ${Math.max(duplicates, 0)}`

    return {
        from: input.ownedRarity,
        to,
        duplicatesSpent: cost,
        removedFromStack: cost + 1,
        unlocksNewRarity: RARITY_RANK[to] > RARITY_RANK[input.unlockedRarity]
    }
}
