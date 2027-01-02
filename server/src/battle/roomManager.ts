import { randomInt, randomUUID } from 'node:crypto'
import type { ErrorCode, ServerMessage } from '../shared/protocol.js'
import type { Action, PlayerIndex } from '../shared/type.js'
import { DEFAULT_TIMINGS, Room, type BattleRecord, type CreateRoom, type Timings } from './room.js'
import { BattleError } from '../errors/BattleError.js'
import { toActiveBattle, type ActiveBattle } from '../services/battle/interruptedBattleLogic.js'


const MAX_SEED = 2 ** 31

const ERROR_TEXTS: Partial<Record<ErrorCode, string>> = {
    UNKNOWN_BATTLE: 'Combat introuvable',
    STALE_ACTION: 'Le combat a déjà avancé',
    ILLEGAL_ACTION: 'Action interdite',
    NOT_READY: 'Le combat n’a pas encore commencé'
}

type Seat = { battleId: string, room: Room, player: PlayerIndex }

export class RoomManager {
    private seats = new Map<number, Seat>()
    private send: (userId: number, message: ServerMessage) => void
    private timings: Timings
    private onFinish: (record: BattleRecord) => void
    private onStart: (entry: ActiveBattle) => void

    constructor(send: (userId: number, message: ServerMessage) => void, onFinish: (record: BattleRecord) => void,timings = DEFAULT_TIMINGS, onStart: (entry: ActiveBattle) => void = () => {}) {
        this.send = send
        this.onFinish = onFinish
        this.timings = timings
        this.onStart = onStart
    }

    createRoom: CreateRoom = (playerA, playerB, ranked = false) => {
        const players: [typeof playerA, typeof playerB] = [playerA, playerB]
        const humans = players.filter(p => p.kind === 'human').map(p => p.setup.userId)

        if (humans.some(userId => this.isBusy(userId))) throw new BattleError('ALREADY_BUSY', 'Tu es déjà en combat')
        if (playerA.setup.userId === playerB.setup.userId) throw new Error('Un joueur ne peut pas se combattre')

        const battleId = randomUUID()
        const seed = randomInt(MAX_SEED)
        const isRanked = ranked && humans.length === 2
        const room = new Room(players, {
            id: battleId,
            ranked: isRanked,
            seed,
            timings: this.timings,
            send: this.send,
            onEnd: record => {
                humans.forEach(userId => this.seats.delete(userId))
                this.onFinish(record)
            }

        })

        players.forEach((participant, index) => {
            if (participant.kind === ('human')) {
                this.seats.set(participant.setup.userId, { battleId, room, player: index as PlayerIndex })
            }
        })
        this.onStart(toActiveBattle(battleId, players, isRanked, seed, new Date()))
        room.start()
        return battleId
    }

    isBusy(userId: number): boolean {
        return this.seats.has(userId)
    }

    play(userId: number, battleId: string, seq: number, action: Action) {
        const seat = this.findSeat(userId, battleId)
        if (!seat) return

        const error = seat.room.play(seat.player, seq, action)
        if (!error) return

        this.sendError(userId, error)
        seat.room.sendState(seat.player)
    }

    forfeit(userId: number, battleId: string) {
        const seat = this.findSeat(userId, battleId)
        if (seat) seat.room.forfeit(seat.player)
    }

    connect(userId: number) {
        const seat = this.seats.get(userId)
        if (!seat) return
        seat.room.connect(seat.player)
        this.notifyOpponent(seat, true)
    }

    disconnect(userId: number) {
        const seat = this.seats.get(userId)
        if (!seat) return
        seat.room.disconnect(seat.player)
        this.notifyOpponent(seat, false)
    }

    private notifyOpponent(seat: Seat, connected: boolean) {
        seat.room.sendTo(seat.player === 0 ? 1 : 0, { type: 'OPPONENT_CONNECTION', battleId: seat.battleId, connected })
    }

    private findSeat(userId: number, battleId: string): Seat | null {
        const seat = this.seats.get(userId)
        if (seat && seat.battleId === battleId) return seat
        this.sendError(userId, 'UNKNOWN_BATTLE')
        return null
    }

    private sendError(userId: number, code: ErrorCode) {
        this.send(userId, { type: 'ERROR', code, message: ERROR_TEXTS[code] ?? 'Erreur' })
    }
}