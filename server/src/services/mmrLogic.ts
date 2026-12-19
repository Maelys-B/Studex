export const START_MMR = 1000
export const PLACEMENT_BATTLES = 20
export const PLACEMENT_K = 32
export const K = 16

export function kFactor(rankedBattles: number): number {
    return rankedBattles < PLACEMENT_BATTLES ? PLACEMENT_K : K
}

export function winChance(mmr: number, opponentMmr: number): number {
    return 1 / (1 + 10 ** ((opponentMmr - mmr) / 400))
}

export function nextMmr(mmr: number, opponentMmr: number, won: boolean, rankedBattles: number): number {
    const score = won ? 1 : 0
    const change = kFactor(rankedBattles) * (score - winChance(mmr, opponentMmr))
    return Math.max(0, mmr + Math.round(change))
}
