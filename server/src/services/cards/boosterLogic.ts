import type { Card, CardKind, BoosterContent, Rarity, BoosterState } from '../../types.js'

const TABLE_LUCK: Record<Rarity, number> = {
    common: 60,
    uncommon: 25,
    rare: 10,
    epic: 4,
    legendary: 1
}

function rollRarity(): Rarity {
    const draw = Math.random() * 100

    if (draw < TABLE_LUCK.common) {
        return 'common'
    }

    if (draw < TABLE_LUCK.common + TABLE_LUCK.uncommon) {
        return 'uncommon'
    }

    if (draw < TABLE_LUCK.common + TABLE_LUCK.uncommon + TABLE_LUCK.rare) {
        return 'rare'
    }

    if (draw < TABLE_LUCK.common + TABLE_LUCK.uncommon + TABLE_LUCK.rare + TABLE_LUCK.epic) {
        return 'epic'
    }

    return 'legendary'
}

export const RARITY_RANK: Record<Rarity, number> = {
    common: 0,
    uncommon: 1,
    rare: 2,
    epic: 3,
    legendary: 4
}

export function isRarity(value: unknown): value is Rarity {
    return typeof value === 'string' && Object.hasOwn(RARITY_RANK, value)
}

function pickRandom(pool: Card[], type: CardKind, rarity: Rarity): Card {
    const candidates = pool.filter(card => card.rarity === rarity && card.type === type)
    if (candidates.length === 0) {
        throw new Error(`No ${type} card with rarity ${rarity} in the database`)
    }
    return candidates[Math.floor(Math.random() * candidates.length)]
}

const RARITIES_DESCENDING: Rarity[] = ['legendary', 'epic', 'rare', 'uncommon', 'common']

export function pickStudent(pool: Card[], rarity: Rarity): Card {
    const students = pool.filter(card => card.type === 'student')

    for (const candidate of RARITIES_DESCENDING.slice(RARITIES_DESCENDING.indexOf(rarity))) {
        const unlocked = students.filter(card => RARITY_RANK[card.rarity] >= RARITY_RANK[candidate])
        if (unlocked.length > 0) {
            const card = unlocked[Math.floor(Math.random() * unlocked.length)]
            return { ...card, rarity: candidate }
        }
    }

    throw new Error('No student card in the database')
}

export function openBooster(pool: Card[]): BoosterContent {
    const rarities: Rarity[] = []
    rarities.push(rollRarity())
    rarities.push(rollRarity())
    rarities.push(rollRarity())
    rarities.sort((a, b) => RARITY_RANK[a] - RARITY_RANK[b])

    return {
        collection: [
            pickRandom(pool, 'collection', rarities[0]),
            pickRandom(pool, 'collection', rarities[1]),
            pickRandom(pool, 'collection', rarities[2])
        ],
        battle: pickRandom(pool, 'battle', rollRarity()),
        student: pickStudent(pool, rollRarity())
    }
}

export const MAX_BOOSTERS = 5
export const BOOSTER_INTERVAL_MS = 2 * 60 * 60 * 1000

export function refillBoosters(state: BoosterState, now: number): BoosterState {
    if (state.stored >= MAX_BOOSTERS) return state

    const gained = Math.floor((now - state.lastGainedAt) / BOOSTER_INTERVAL_MS)
    if (gained <= 0) return state

    return {
        stored: Math.min(state.stored + gained, MAX_BOOSTERS),
        lastGainedAt: state.lastGainedAt + gained * BOOSTER_INTERVAL_MS
    }
}

export function consumeBooster(state: BoosterState, now: number): BoosterState | null {
    const current = refillBoosters(state, now)
    if (current.stored <= 0) return null

    return {
        stored: current.stored - 1,
        lastGainedAt: current.stored >= MAX_BOOSTERS ? now : current.lastGainedAt
    }
}
