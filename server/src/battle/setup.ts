import { DECK_SIZE, validateLineup } from '../shared/deck.js'
import type { Lineup, StudentCardView } from '../shared/protocol.js'
import type { Talent } from '../shared/talent.js'
import type { Ability, BattleCard, PlayerSetup, Rarity } from '../shared/type.js'
import type { ChooseAction, Participant } from './room.js'

export type StoredCard = {
    id: number,
    name: string,
    image: string | null,
    rarity: Rarity,
    hp: number | null,
    attacks: { name: string, kind: Ability['kind'], energy_cost: number, damage: number }[]
}

export function toBattleCards(cards: StoredCard[]): BattleCard[] {
    return cards.flatMap(card => {
        if (card.hp === null || card.attacks.length !== 2) return []

        const [first, second] = card.attacks.map(attack => ({
            name: attack.name,
            kind: attack.kind,
            cost: attack.energy_cost,
            value: attack.damage
        }))
        return [{ id: card.id, name: card.name, image: card.image, rarity: card.rarity, maxHp: card.hp, hp: card.hp, abilities: [first, second]}]
    })
}

export function shuffle<T>(items: T[], random: () => number): T[] {
    const copy = [...items]
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1))
        ;[copy[i], copy[j]] = [copy[j], copy[i]]
    }
    return copy
}

export function randomLineup(cards: BattleCard[], random: () => number): Lineup | null {
    const [active, first, second] = shuffle(cards.map(card => card.id), random)
    if (second === undefined) return null
    return {active, bench: [first, second]}
}

export function randomDeck(cards: BattleCard[], random: () => number): BattleCard[] | null {
    if (cards.length < DECK_SIZE) return null
    return shuffle(cards, random).slice(0, DECK_SIZE)
}

export function buildSetup(userId: number, talent: Talent, deck: BattleCard[], lineup: Lineup): PlayerSetup | string {
    const ids = deck.map(card => card.id)
    if (ids.length !== DECK_SIZE) return `Il te faut un deck de ${DECK_SIZE} cartes de combat`

    const error = validateLineup(ids, lineup.active, lineup.bench)
    if (error) return error

    const chosen = [lineup.active, ...lineup.bench]
    const [first, second] = ids.filter(id => !chosen.includes(id))

    return {
        userId,
        talent,
        cards: deck,
        active: lineup.active,
        bench: lineup.bench,
        reserve: [first, second]
    }
}

export type Fighter =
    | { kind: 'human', userId: number, name: string, card: StudentCardView | null, talent: Talent, deck: BattleCard[] }
    | { kind: 'bot', id: string, userId: number, name: string, talent: Talent, deck: BattleCard[], chooseAction: ChooseAction }

export function toParticipant(fighter: Fighter, lineup: Lineup): Participant | string {
    const setup = buildSetup(fighter.userId, fighter.talent, fighter.deck, lineup)
    if (typeof setup === 'string') return setup

    return fighter.kind === 'bot'
        ? { kind: 'bot', id: fighter.id, name: fighter.name, card: null, setup, chooseAction: fighter.chooseAction }
        : { kind: 'human', name: fighter.name, card: fighter.card, setup }
}
