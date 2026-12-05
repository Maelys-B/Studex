import { TALENTS } from '../shared/talent.js';
import type { Action, BattleState, PlayerIndex, PlayerSetup, PlayerState, PlayerView, PublicPlayer, ActionResult, BattleEvent } from '../shared/type.js';
import { actionKey } from'../shared/actions.js';
import { KOS_TO_WIN } from '../shared/rules.js'

export const MAX_TURNS = 30

function createPlayer(setup: PlayerSetup): PlayerState {
    return {
        userId: setup.userId,
        cards: Object.fromEntries(setup.cards.map(card => [card.id, {...card}])),
        active: setup.active,
        bench: [...setup.bench],
        reserve: [...setup.reserve],
        energy: TALENTS[setup.talent].startEnergy ?? 0,
        shield: 0,
        knockouts: 0,
        talent: setup.talent
    }
}

export function createBattle(setups: [PlayerSetup, PlayerSetup], first: PlayerIndex): BattleState {
    const players: [PlayerState, PlayerState] = [createPlayer(setups[0]), createPlayer(setups[1])]
    players[first].energy += 1
    return { players, current: first, turn: 1, phase: 'action', result: null}
}

export function getLegalActions(state: BattleState, player: PlayerIndex): Action[] {
    if (state.phase === 'ended' || state.current !== player) {
        return []
    }

    const me = state.players[player]

    if (state.phase === 'choose_next') {
        return nextCandidates(me).map((cardId): Action => ({ type: 'CHOOSE_NEXT', cardId }))
    }

    if (state.phase === 'choose_bench') {
        return me.reserve.map((cardId): Action => ({ type: 'CHOOSE_BENCH', cardId }))
    }

    const actions: Action[] = [{ type: 'PASS' }]

    me.cards[me.active].abilities.forEach((ability, index) => {
        if (me.energy >= ability.cost) {
            actions.push({ type: 'USE_ABILITY', index: index as 0 | 1 })
        }
    })

    for (const benchId of me.bench) {
        actions.push({ type: 'SWITCH', from: me.active, to: benchId})
    }

    return actions
}

function opponent(player: PlayerIndex): PlayerIndex {
    return player ===  0 ? 1 : 0
}

function totalHp(player: PlayerState): number {
    return Object.values(player.cards).reduce((sum, card) => sum + card.hp, 0)
}

function decideWinner(state: BattleState): PlayerIndex | 'draw' {
    const [a, b] = state.players
    if (a.knockouts !== b.knockouts) {
        return a.knockouts > b.knockouts ? 0 : 1
    }
    const hpA = totalHp(a)
    const hpB = totalHp(b)
    if (hpA !== hpB) {
        return hpA > hpB ? 0 : 1
    }
    return 'draw'
}

function finish(state: BattleState, result: PlayerIndex | 'draw') {
    state.phase = 'ended'
    state.result = result
}

function endTurn(state: BattleState) {
    const next = opponent(state.current)
    state.players[next].shield = 0
    if (state.turn >= MAX_TURNS) {
        finish(state, decideWinner(state))
        return
    }
    state.turn++
    state.current = next
    state.players[next].energy++
    state.phase = 'action'
}

function switchActive(me: PlayerState, to: number) {
    me.bench = me.bench.map(id => (id === to ? me.active : id))
    me.active = to
    me.shield = 0
}

function useAbility(state: BattleState, player: PlayerIndex, index: 0 | 1, events: BattleEvent[]) {
    const foeIndex = opponent(player)
    const me = state.players[player]
    const foe = state.players[opponent(player)]
    const effect = TALENTS[me.talent]
    const ability = me.cards[me.active].abilities[index]
    me.energy -= ability.cost

    if (ability.kind === 'defense') {
        me.shield = ability.value + (effect.defenseBonus ?? 0)
        events.push({ type: 'SHIELD', player, cardId: me.active, value: me.shield })
        endTurn(state)
        return
    }

    const power = ability.value + (effect.attackBonus ?? 0)
    const absorbed = Math.min(power, foe.shield)
    const target = foe.cards[foe.active]
    const hpBefore = target.hp
    foe.shield = 0
    target.hp = Math.max(0, hpBefore - (power - absorbed))
    events.push({ type: 'DAMAGE', player: foeIndex, cardId: target.id, amount: hpBefore - target.hp, absorbed })

    if (target.hp > 0) {
        endTurn(state)
        return
    }

    me.knockouts++
    events.push({ type: 'KO', player: foeIndex, cardId: target.id })
    if (me.knockouts >= KOS_TO_WIN) {
        finish(state, player)
        return
    }

    endTurn(state)
    if (state.phase === 'ended') {
        return
    }

    const candidates = nextCandidates(foe)
    if (candidates.length > 1) {
        state.phase = 'choose_next'
    } else {
        chooseNext(state, foeIndex, candidates[0], events)
    }
}

function nextCandidates(me: PlayerState): number[] {
    return me.bench.length > 0 ? me.bench : me.reserve
}

function moveToBench(me: PlayerState, cardId: number, player: PlayerIndex, events: BattleEvent[]) {
    me.reserve = me.reserve.filter(id => id !== cardId)
    me.bench.push(cardId)
    events.push({ type: 'RESERVE_UP', player, cardId })
}

function chooseNext(state: BattleState, player: PlayerIndex, cardId: number, events: BattleEvent[]) {
    const me = state.players[player]
    const fromBench = me.bench.includes(cardId)
    me.active = cardId
    me.bench = me.bench.filter(id => id !== cardId)
    me.reserve = me.reserve.filter(id => id !== cardId)
    events.push({ type: 'NEXT_ACTIVE', player, cardId })
    state.phase = 'action'

    if (!fromBench || me.reserve.length === 0) return
    if (me.reserve.length === 1) {
        moveToBench(me, me.reserve[0], player, events)
        return
    }
    state.phase = 'choose_bench'
}

export function applyAction(state: BattleState, player: PlayerIndex, action: Action): ActionResult {
    const legal = getLegalActions(state, player).map(actionKey)
    if (!legal.includes(actionKey(action))) {
        throw new Error('Action interdite')
    }

    const next = structuredClone(state)
    const me = next.players[player]
    const events: BattleEvent[] = []

    switch (action.type) {
        case 'USE_ABILITY':
            useAbility(next, player, action.index, events)
            break
        case 'SWITCH':
            switchActive(me, action.to)
            events.push({ type: 'SWITCH', player, from: action.from, to: action.to})
            endTurn(next)
            break
        case 'PASS':
            endTurn(next)
            break
        case 'CHOOSE_NEXT':
            chooseNext(next, player, action.cardId, events)
            break
        case 'CHOOSE_BENCH':
            moveToBench(me, action.cardId, player, events)
            next.phase = 'action'
            break
    }

    if (next.result !== null) {
        events.push({ type: 'END', result: next.result})
    }
    return { state: next, events }
}

function publicPlayer(player: PlayerState): PublicPlayer {
    return {
        userId: player.userId,
        active: player.cards[player.active],
        bench: player.bench.map(id => player.cards[id]),
        reserveCount: player.reserve.length,
        energy: player.energy,
        shield: player.shield,
        knockouts: player.knockouts,
        talent: player.talent
    }
}

export function getPlayerView(state: BattleState, player: PlayerIndex): PlayerView {
    const me = state.players[player]
    const foe = state.players[opponent(player)]
    return {
        you: player,
        turn: state.turn,
        maxTurns: MAX_TURNS,
        yourTurn: state.current === player && state.phase !== 'ended',
        phase: state.phase,
        result: state.result,
        me: { ...publicPlayer(me), reserve: me.reserve.map(id => me.cards[id]) },
        opponent: publicPlayer(foe),
        legalActions: getLegalActions(state, player)
    }
}

export function forfeit(state: BattleState, player: PlayerIndex): ActionResult {
    if (state.phase === 'ended') {
        throw new Error('Combat déjà terminé')
    }

    const next = structuredClone(state)
    const winner = opponent(player)
    finish(next, winner)
    return {
        state: next,
        events: [
            { type: 'FORFEIT', player },
            { type: 'END', result: winner }
        ]
    }
}