import { HttpError } from '../errors/HttpError.js'
import type { DraftCard, ReplayRequest, SimulationRequest } from '../shared/simulator.js'
import type { Ability, Rarity } from '../shared/type.js'
import { RARITIES } from '../battle/cardBalance.js'

export const MAX_GAMES = 10000
const MAX_SEED = 2 ** 31
const MAX_CARDS = 200
const MAX_DRAFTS = 10
const MAX_NAME = 60

function fail(message: string): never {
    throw new HttpError(400, message)
}

function toObject(value: unknown): Record<string, unknown> {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) fail('Requête invalide')
    return value as Record<string, unknown>
}

function toInteger(value: unknown, min: number, max: number, label: string): number {
    if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max) {
        fail(`${label} : un entier entre ${min} et ${max} est attendu`)
    }
    return value
}

function toText(value: unknown, label: string): string {
    if (typeof value !== 'string' || value.trim() === '' || value.length > MAX_NAME) fail(`${label} invalide`)
    return value.trim()
}

function toList(value: unknown, max: number, label: string): unknown[] {
    if (!Array.isArray(value) || value.length > max) fail(`${label} : ${max} au maximum`)
    return value
}

function toIds(value: unknown): number[] {
    const ids = toList(value, MAX_CARDS, 'Cartes').map(id => toInteger(id, 1, Number.MAX_SAFE_INTEGER, 'Carte'))
    return [...new Set(ids)]
}

function toAbility(value: unknown): Ability {
    const ability = toObject(value)
    if (ability.kind !== 'attack' && ability.kind !== 'defense') fail('Type de capacité invalide')

    return {
        name: toText(ability.name, 'Nom de capacité'),
        kind: ability.kind,
        cost: toInteger(ability.cost, 1, 3, 'Coût'),
        value: toInteger(ability.value, 0, 300, 'Valeur'),
    }
}

export function toDraft(value: unknown): DraftCard {
    const draft = toObject(value)
    const rarity = draft.rarity as Rarity
    if (!RARITIES.includes(rarity)) fail('Rareté invalide')

    const [first, second, ...rest] = toList(draft.abilities, 2, 'Capacités')
    if (second === undefined || rest.length > 0) fail('Une carte a exactement 2 capacités')

    return {
        name: toText(draft.name, 'Nom de carte'),
        rarity,
        hp: toInteger(draft.hp, 1, 300, 'PV'),
        abilities: [toAbility(first), toAbility(second)],
    }
}

export function toSimulationRequest(value: unknown): SimulationRequest {
    const body = toObject(value)
    if (body.kind !== 'cards' && body.kind !== 'bots') fail('Type de simulation invalide')

    const games = toInteger(body.games, 2, MAX_GAMES, 'Nombre de combats')
    if (games % 2 !== 0) fail('Le nombre de combats doit être pair')

    return {
        kind: body.kind,
        bot: toText(body.bot, 'Bot'),
        cardIds: toIds(body.cardIds),
        drafts: toList(body.drafts, MAX_DRAFTS, 'Cartes brouillon').map(toDraft),
        games,
        seed: toInteger(body.seed, 0, MAX_SEED, 'Graine'),
    }
}

export function toReplayRequest(value: unknown): ReplayRequest {
    const body = toObject(value)

    return {
        botA: toText(body.botA, 'Bot'),
        botB: toText(body.botB, 'Bot'),
        deckA: toIds(body.deckA),
        deckB: toIds(body.deckB),
        cardIds: toIds(body.cardIds),
        drafts: toList(body.drafts, MAX_DRAFTS, 'Cartes brouillon').map(toDraft),
        seed: toInteger(body.seed, 0, MAX_SEED, 'Graine'),
    }
}
