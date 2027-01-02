import type { Ability, BattleCard, PlayerSetup, Rarity } from '../shared/type.js'
import { createRandom } from './random.js'
import type { ChooseAction } from './room.js'
import { drain, playBattle, randomSetup, type Steps } from './simulation.js'

const MAX_SEED = 2 ** 31

export const RARITIES: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary']

type Limits = { hp: number, values: [number, number, number] }

export const MINIMUMS: Limits = { hp: 60, values: [20, 40, 60] }

export const GRID: Record<Rarity, Limits> = {
    common: { hp: 75, values: [25, 45, 65] },
    uncommon: { hp: 77, values: [26, 47, 67] },
    rare: { hp: 80, values: [27, 49, 70] },
    epic: { hp: 82, values: [28, 51, 72] },
    legendary: { hp: 85, values: [30, 53, 75] },
}

export const DOUBLE_ATTACK_HP_PENALTY = 6
export const HEAVY_ATTACK_DEFENSE_HP_BONUS = 8

export function maxHpFor(rarity: Rarity, abilities: BattleCard['abilities']): number {
    const onlyAttacks = abilities.every(ability => ability.kind === 'attack')
    if (onlyAttacks) return GRID[rarity].hp - DOUBLE_ATTACK_HP_PENALTY

    const hasHeavyAttack = abilities.some(ability => ability.kind === 'attack' && ability.cost === 3)
    const hasDefense = abilities.some(ability => ability.kind === 'defense')
    return GRID[rarity].hp + (hasHeavyAttack && hasDefense ? HEAVY_ATTACK_DEFENSE_HP_BONUS : 0)
}

export type CardScore = {
    card: BattleCard,
    games: number,
    score: number
}

export function profileOf(card: BattleCard): string {
    return card.abilities
        .map(ability => `${ability.kind === 'attack' ? 'A' : 'D'}${ability.cost}`)
        .sort()
        .join(' + ')
}

export function gridViolations(card: BattleCard): string[] {
    const limits = GRID[card.rarity]
    const violations: string[] = []

    if (card.maxHp < MINIMUMS.hp || card.maxHp > maxHpFor(card.rarity, card.abilities)) violations.push(`PV ${card.maxHp}`)

    for (const ability of card.abilities) {
        const slot = ability.cost - 1
        if (ability.value < MINIMUMS.values[slot] || ability.value > limits.values[slot]) {
            violations.push(`${ability.name} : ${ability.value} pour un coût de ${ability.cost}`)
        }
    }

    if (!card.abilities.some(ability => ability.kind === 'attack')) violations.push('aucune attaque')

    return violations
}

export function gridProfiles(rarity: Rarity): BattleCard[] {
    const limits = GRID[rarity]
    const abilities = (['attack', 'defense'] as const).flatMap(kind =>
        limits.values.map((value, slot): Ability => ({ name: `${kind} ${slot + 1}`, kind, cost: slot + 1, value }))
    )
    const pairs = abilities.flatMap((first, index) =>
        abilities.slice(index + 1)
            .filter(second => first.kind === 'attack' || second.kind === 'attack')
            .map((second): [Ability, Ability] => [first, second])
    )

    return pairs.map((pair, index) => ({
        id: index + 1,
        name: `Profil ${index + 1}`,
        image: null,
        rarity,
        maxHp: maxHpFor(rarity, pair),
        hp: maxHpFor(rarity, pair),
        abilities: pair,
    }))
}

function* dealSteps(
    pools: [BattleCard[], BattleCard[]],
    chooser: ChooseAction,
    games: number,
    seed: number,
    onResult: (setups: [PlayerSetup, PlayerSetup], scores: [number, number]) => void
): Steps<void> {
    if (!Number.isInteger(games) || games < 2 || games % 2 !== 0) {
        throw new Error('Le nombre de combats doit être un entier pair')
    }

    const random = createRandom(seed)

    for (let deal = 0; deal < games / 2; deal++) {
        const first = randomSetup(-1, pools[0], random)
        const second = randomSetup(-2, pools[1], random)
        const battleSeed = Math.floor(random() * MAX_SEED)

        for (const swapped of [false, true]) {
            const setups: [PlayerSetup, PlayerSetup] = swapped ? [second, first] : [first, second]
            const result = playBattle(setups, [chooser, chooser], battleSeed)
            const left = result === 'draw' ? 0.5 : result === 0 ? 1 : 0
            const scores: [number, number] = swapped ? [1 - left, left] : [left, 1 - left]

            onResult([first, second], scores)
        }
        yield
    }
}

export function duelPools(
    pool: BattleCard[],
    opposingPool: BattleCard[],
    chooser: ChooseAction,
    games: number,
    seed: number
): number {
    let total = 0
    drain(dealSteps([pool, opposingPool], chooser, games, seed, (_, scores) => {
        total += scores[0]
    }))
    return total / games
}

export function measureCards(cards: BattleCard[], chooser: ChooseAction, games: number, seed: number): CardScore[] {
    return drain(measureCardsSteps(cards, chooser, games, seed))
}

export function* measureCardsSteps(
    cards: BattleCard[],
    chooser: ChooseAction,
    games: number,
    seed: number
): Steps<CardScore[]> {
    const totals = new Map(cards.map(card => [card.id, { card, games: 0, total: 0 }]))

    yield* dealSteps([cards, cards], chooser, games, seed, (setups, scores) => {
        const decks = setups.map(setup => new Set(setup.cards.map(card => card.id)))

        for (const entry of totals.values()) {
            const holders = [0, 1].filter(side => decks[side].has(entry.card.id))
            if (holders.length !== 1) continue

            entry.games++
            entry.total += scores[holders[0]]
        }
    })

    return [...totals.values()]
        .map(({ card, games, total }) => ({ card, games, score: games === 0 ? 0.5 : total / games }))
        .sort((a, b) => b.score - a.score)
}
