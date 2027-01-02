import type { BattleSnapshot, ErrorCode, ServerMessage, StudentCardView } from '../shared/protocol.js'
import type { Action, ActionResult, BattleState, PlayerIndex, PlayerSetup, PlayerView } from '../shared/type.js'
import { applyAction, createBattle, forfeit, getPlayerView } from './engine.js'
import { createBattleRandom, drawFirstPlayer } from './random.js'
import { INTRO_MS, TURN_MS } from '../shared/protocol.js'

export type Timings = {
    turnMs: number,
    reconnectMs: number,
    botDelayMs: number,
    introMs: number
}

export const DEFAULT_TIMINGS: Timings = { turnMs: TURN_MS, reconnectMs: 60000, botDelayMs: 1000, introMs: INTRO_MS }

export type ChooseAction = (view: PlayerView, random: () => number) => Action

export type Participant = 
    | { kind: 'human', name: string, card: StudentCardView | null, setup: PlayerSetup }
    | { kind: 'bot', id: string, name: string, card: null, setup: PlayerSetup, chooseAction: ChooseAction }

export type CreateRoom = (playerA: Participant, playerB: Participant, ranked?: boolean) => string

export type LoggedAction = {
    player: PlayerIndex,
    action: Action | { type: 'FORFEIT'}
}

export type BattleRecord = {
    id: string,
    players: [Participant, Participant],
    ranked: boolean,
    seed: number,
    result: PlayerIndex | 'draw',
    turns: number,
    actions: LoggedAction[],
    startedAt: Date,
    endedAt: Date
}

export type RoomOptions = {
    id: string,
    ranked: boolean,
    seed: number,
    timings: Timings,
    send: (userId: number, message: ServerMessage) => void,
    onEnd: (record: BattleRecord ) => void
}

const INDEXES: PlayerIndex[] = [0, 1]

export class Room {
    readonly players: [Participant, Participant]
    private options: RoomOptions
    private state: BattleState
    private random: () => number
    private seq = 0
    private actions: LoggedAction[] = []
    private startedAt = new Date
    private botTimer?: NodeJS.Timeout
    private turnTimer?: NodeJS.Timeout
    private introTimer?: NodeJS.Timeout
    private introDone: boolean
    private turnEndsAt = 0
    private awayTimers = new Map<PlayerIndex, NodeJS.Timeout>()

    constructor(players: [Participant, Participant], options: RoomOptions) {
        this.players = players
        this.options = options
        this.random = createBattleRandom(options.seed)
        this.introDone = options.timings.introMs <= 0
        this.state = createBattle([players[0].setup, players[1].setup], drawFirstPlayer(options.seed))
    }

    start() {
        for (const player of INDEXES) {
            this.sendState(player)
        }

        this.introTimer = setTimeout(() => {
            if (this.state.phase === 'ended') return
            this.introDone = true
            this.startTurn()
            for (const player of INDEXES) {
                this.sendState(player)
            }
        }, this.options.timings.introMs)
    }

    play(player: PlayerIndex, seq: number, action: Action): ErrorCode | null {
        if (!this.introDone) return 'NOT_READY'
        if (seq !== this.seq) return 'STALE_ACTION'

        let result: ActionResult
        try {
            result = applyAction(this.state, player, action)
        } catch {
            return 'ILLEGAL_ACTION'
        }
        this.actions.push({ player, action })
        this.update(result)
        return null
    }

    forfeit(player: PlayerIndex) {
        if (this.state.phase === 'ended') return
        clearTimeout(this.introTimer)
        this.actions.push({ player, action: { type: 'FORFEIT' }})
        this.update(forfeit(this.state, player))
    }

    connect(player: PlayerIndex) {
        clearTimeout(this.awayTimers.get(player))
        this.awayTimers.delete(player)
        this.sendState(player)
    }

    disconnect(player: PlayerIndex) {
        if (this.state.phase === 'ended') return
        clearTimeout(this.awayTimers.get(player))
        this.awayTimers.set(player, setTimeout(() => this.forfeit(player), this.options.timings.reconnectMs))
    }

    sendState(player: PlayerIndex) {
        const opponent = this.players[player === 0 ? 1 : 0]
        this.sendTo(player, {
            type: 'BATTLE_STATE',
            opponentName: opponent.name,
            opponentIsBot: opponent.kind === 'bot',
            opponentCard: opponent.card,
            battle: this.snapshot(player)
        })
    }

    sendTo(player: PlayerIndex, message: ServerMessage) {
        const participant = this.players[player]
        if (participant.kind === 'human') {
            this.options.send(participant.setup.userId, message)
        }
    }

    private update(result: ActionResult) {
        this.state = result.state
        this.seq++
        this.stopTurn()

        if (this.state.phase === 'ended') {
            this.stopAwayTimers()
        } else {
            this.startTurn()
        }

        for (const player of INDEXES) {
            this.sendTo(player, { type: 'BATTLE_UPDATE', battle: this.snapshot(player), events: result.events })
        }

        if (this.state.phase === 'ended') {
            this.options.onEnd(this.record())
        }
    }

    private startTurn() {
        const { turnMs } = this.options.timings
        this.turnEndsAt = Date.now() + turnMs
        this.turnTimer = setTimeout(() => this.playDefault(), turnMs)
        this.scheduleBot()
    }

    private stopTurn() {
        clearTimeout(this.introTimer)
        clearTimeout(this.turnTimer)
        clearTimeout(this.botTimer)
        this.turnEndsAt = 0
    }

    private stopAwayTimers() {
        for (const timer of this.awayTimers.values()) {
            clearTimeout(timer)
        }
        this.awayTimers.clear()
    }

    private playDefault() {
        const player = this.state.current
        const { legalActions } = getPlayerView(this.state, player)
        this.play(player, this.seq, legalActions[0])
    }
    
    private scheduleBot() {
        const player = this.state.current
        const participant = this.players[player]

        if (participant.kind !== 'bot') return

        this.botTimer = setTimeout(() => {
            const view = getPlayerView(this.state, player)
            let error: ErrorCode | null = 'ILLEGAL_ACTION'

            try {
                error = this.play(player, this.seq, participant.chooseAction(view, this.random))
            } catch (err) {
                console.error(`Bot ${participant.name} en erreur`, err)
            }
            
            if (error) this.playDefault()
        }, this.options.timings.botDelayMs)
    }

    private record(): BattleRecord {
        return {
            id: this.options.id,
            players: this.players,
            ranked: this.options.ranked,
            seed: this.options.seed,
            result: this.state.result ?? 'draw',
            turns: this.state.turn,
            actions: this.actions,
            startedAt: this.startedAt,
            endedAt: new Date()
        }
    }
    private snapshot(player: PlayerIndex): BattleSnapshot {
        return {
            battleId: this.options.id,
            seq: this.seq,
            view: getPlayerView(this.state, player),
            timeLeftMs: Math.max(0, this.turnEndsAt - Date.now())
        }
    }
}