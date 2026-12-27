import type { ReplayFighter, ReplayStep } from '../shared/simulator.js'
import type { Action, BattleEvent, BattleState, PlayerIndex, PlayerSetup, PlayerState } from '../shared/type.js'
import { applyAction, createBattle, getPlayerView } from './engine.js'
import { createRandom } from './random.js'
import type { ChooseAction } from './room.js'

function fighter(player: PlayerState): ReplayFighter {
    const summary = (id: number) => {
        const { name, hp, maxHp } = player.cards[id]
        return { name, hp, maxHp }
    }

    return {
        active: summary(player.active),
        bench: player.bench.map(summary),
        energy: player.energy,
        shield: player.shield,
        knockouts: player.knockouts,
    }
}

function fighters(state: BattleState): [ReplayFighter, ReplayFighter] {
    return [fighter(state.players[0]), fighter(state.players[1])]
}

function describeAction(state: BattleState, player: PlayerIndex, action: Action): string {
    const me = state.players[player]
    const name = (id: number) => me.cards[id].name

    switch (action.type) {
        case 'USE_ABILITY': {
            const ability = me.cards[me.active].abilities[action.index]
            return `${name(me.active)} utilise « ${ability.name} » (coût ${ability.cost})`
        }
        case 'SWITCH': return `remplace ${name(action.from)} par ${name(action.to)}`
        case 'PASS': return 'passe son tour'
        case 'CHOOSE_NEXT': return `envoie ${name(action.cardId)}`
        case 'CHOOSE_BENCH': return `place ${name(action.cardId)} sur le banc`
    }
}

function describeEvent(state: BattleState, event: BattleEvent): string | null {
    switch (event.type) {
        case 'DAMAGE': {
            const card = state.players[event.player].cards[event.cardId]
            const absorbed = event.absorbed > 0 ? ` (${event.absorbed} absorbés par le bouclier)` : ''
            return `${card.name} perd ${event.amount} PV${absorbed}`
        }
        case 'SHIELD': return `bouclier de ${event.value}`
        case 'KO': return `${state.players[event.player].cards[event.cardId].name} est KO`
        default: return null
    }
}

export function replayBattle(
    setups: [PlayerSetup, PlayerSetup],
    choosers: [ChooseAction, ChooseAction],
    seed: number
): { start: [ReplayFighter, ReplayFighter], steps: ReplayStep[], result: PlayerIndex | 'draw' } {
    const random = createRandom(seed)
    let state = createBattle(setups, 0)
    const start = fighters(state)
    const steps: ReplayStep[] = []

    while (state.result === null) {
        const player = state.current
        const turn = state.turn
        const action = choosers[player](getPlayerView(state, player), random)
        const described = describeAction(state, player, action)
        const outcome = applyAction(state, player, action)
        state = outcome.state

        const effects = outcome.events.flatMap(event => describeEvent(state, event) ?? [])
        steps.push({ turn, player, lines: [described, ...effects], fighters: fighters(state) })
    }

    return { start, steps, result: state.result }
}
