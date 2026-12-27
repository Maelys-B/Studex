import type { Action, BattleCard, BattleState, PlayerIndex, PlayerState, PlayerView, PublicPlayer } from '../../shared/type.js'
import { applyAction, getLegalActions } from '../engine.js'

const WIN = 100000

export type VeteranSettings = {
    depth: number,
    knockout: number,
    hp: number,
    energy: number,
}

export const VETERAN_SETTINGS: VeteranSettings = {
    depth: 2,
    knockout: 120,
    hp: 1,
    energy: 12,
}

function average(values: number[]): number {
    return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length)
}

function unknownCards(visible: BattleCard[], count: number): BattleCard[] {
    const model = visible.reduce((best, card) => (card.maxHp > best.maxHp ? card : best))
    const hp = average(visible.map(card => card.maxHp))

    return Array.from({ length: count }, (_, index) => ({ ...model, id: -(index + 1), maxHp: hp, hp }))
}

function toPlayer(player: PublicPlayer, reserve: BattleCard[]): PlayerState {
    const cards = [player.active, ...player.bench, ...reserve]

    return {
        userId: player.userId,
        cards: Object.fromEntries(cards.map(card => [card.id, card])),
        active: player.active.id,
        bench: player.bench.map(card => card.id),
        reserve: reserve.map(card => card.id),
        energy: player.energy,
        shield: player.shield,
        knockouts: player.knockouts,
        talent: player.talent,
    }
}

export function imagineState(view: PlayerView): BattleState {
    const { me, opponent } = view
    const mine = toPlayer(me, me.reserve)
    const theirs = toPlayer(opponent, unknownCards([opponent.active, ...opponent.bench], opponent.reserveCount))

    return {
        players: view.you === 0 ? [mine, theirs] : [theirs, mine],
        current: view.you,
        turn: view.turn,
        phase: view.phase,
        result: view.result,
    }
}

function totalHp(player: PlayerState): number {
    return Object.values(player.cards).reduce((sum, card) => sum + card.hp, 0)
}

function evaluate(state: BattleState, me: PlayerIndex, settings: VeteranSettings): number {
    if (state.result === 'draw') return 0
    if (state.result !== null) return state.result === me ? WIN : -WIN

    const mine = state.players[me]
    const theirs = state.players[me === 0 ? 1 : 0]

    return (mine.knockouts - theirs.knockouts) * settings.knockout
        + (totalHp(mine) - totalHp(theirs)) * settings.hp
        + (mine.energy - theirs.energy) * settings.energy
}

function search(
    state: BattleState,
    me: PlayerIndex,
    depth: number,
    alpha: number,
    beta: number,
    settings: VeteranSettings
): number {
    if (state.result !== null || depth === 0) return evaluate(state, me, settings)

    const player = state.current
    const maximizing = player === me
    let best = maximizing ? -Infinity : Infinity

    for (const action of getLegalActions(state, player)) {
        const next = applyAction(state, player, action).state
        const value = search(next, me, next.turn === state.turn ? depth : depth - 1, alpha, beta, settings)

        if (maximizing) {
            best = Math.max(best, value)
            alpha = Math.max(alpha, best)
        } else {
            best = Math.min(best, value)
            beta = Math.min(beta, best)
        }
        if (alpha >= beta) break
    }

    return best
}

export function chooseVeteranAction(
    view: PlayerView,
    random: () => number,
    settings: VeteranSettings = VETERAN_SETTINGS
): Action {
    const actions = view.legalActions
    if (actions.length === 0) throw new Error('Aucune action possible')

    const state = imagineState(view)
    const scored = actions.map(action => {
        const next = applyAction(state, view.you, action).state
        const depth = next.turn === state.turn ? settings.depth : settings.depth - 1
        return { action, score: search(next, view.you, depth, -Infinity, Infinity, settings) }
    })
    const best = Math.max(...scored.map(entry => entry.score))
    const top = scored.filter(entry => entry.score === best)

    return top[Math.floor(random() * top.length)].action
}
