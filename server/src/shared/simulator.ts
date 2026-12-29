import type { Talent } from './talent.js'
import type { Ability, BattleEvent, PlayerView, Rarity } from './type.js'

export type SimulatorBot = { id: string, name: string, mmr: number }

export type DraftCard = {
    name: string,
    rarity: Rarity,
    hp: number,
    abilities: [Ability, Ability]
}

export type SimulatorCard = {
    id: number,
    name: string,
    rarity: Rarity,
    hp: number,
    abilities: [Ability, Ability],
    profile: string,
    violations: string[],
    image: string | null,
    number: number,
    descriptions: string[]
}

export type SimulatorCatalog = {
    bots: SimulatorBot[],
    cards: SimulatorCard[],
    ignored: string[]
}

export type SimulationKind = 'cards' | 'bots'

export type SimulationRequest = {
    kind: SimulationKind,
    bot: string,
    cardIds: number[],
    drafts: DraftCard[],
    games: number,
    seed: number
}

export type CardRow = {
    card: SimulatorCard,
    draft: boolean,
    games: number,
    score: number | null,
    before: number | null
}

export type BotRow = {
    bot: string,
    opponent: string,
    wins: number,
    draws: number,
    losses: number,
    score: number
}

export type SimulationResult =
    | { kind: 'cards', games: number, rows: CardRow[] }
    | { kind: 'bots', games: number, rows: BotRow[] }

export type SimulationJob = {
    id: string,
    status: 'running' | 'done' | 'cancelled' | 'error',
    progress: number,
    error: string | null,
    result: SimulationResult | null
}

export type ReplayRequest = {
    botA: string,
    botB: string,
    deckA: number[],
    deckB: number[],
    cardIds: number[],
    drafts: DraftCard[],
    seed: number
}

export type ReplayFighter = {
    active: { name: string, hp: number, maxHp: number },
    bench: { name: string, hp: number, maxHp: number }[],
    energy: number,
    shield: number,
    knockouts: number,
    totalHp: number
}

export type ReplayStep = {
    turn: number,
    player: 0 | 1,
    lines: string[],
    events: BattleEvent[],
    fighters: [ReplayFighter, ReplayFighter]
}

export type Replay = {
    sides: [{ bot: string, talent: Talent, deck: string[] }, { bot: string, talent: Talent, deck: string[] }],
    start: [ReplayFighter, ReplayFighter],
    views: PlayerView[],
    steps: ReplayStep[],
    result: 0 | 1 | 'draw'
}
