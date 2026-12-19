import { randomUUID } from 'node:crypto'
import { BattleError } from '../errors/BattleError.js'
import { LINEUP_MS, type ErrorCode, type Lineup, type ServerMessage } from '../shared/protocol.js'
import { randomLineup, toParticipant, type Fighter } from './setup.js'
import type { CreateRoom } from './room.js'

export type PendingOptions = {
    createRoom: CreateRoom,
    send: (userId: number, message: ServerMessage) => void,
    lineupMs?: number
}

export type OpenMatch = (first: Fighter, second: Fighter, ranked: boolean) => string

type Pending = {
    id: string,
    fighters: [Fighter, Fighter],
    lineups: (Lineup | null)[],
    ranked: boolean,
    timer: NodeJS.Timeout
}

export class PendingMatches {
    private matches = new Map<string, Pending>()
    private seats = new Map<number, string>()
    private options: PendingOptions

    constructor(options: PendingOptions) {
        this.options = options
    }

    has(userId: number): boolean {
        return this.seats.has(userId)
    }

    open: OpenMatch = (first, second, ranked) => {
        const fighters: [Fighter, Fighter] = [first, second]
        const id = randomUUID()
        const lineupMs = this.options.lineupMs ?? LINEUP_MS

        const match: Pending = {
            id,
            fighters,
            lineups: fighters.map(fighter => this.botLineup(fighter)),
            ranked,
            timer: setTimeout(() => this.startMatch(id), lineupMs)
        }
        this.matches.set(id, match)

        fighters.forEach((fighter, index) => {
            if (fighter.kind !== 'human') return
            const opponent = fighters[index === 0 ? 1 : 0]

            this.seats.set(fighter.userId, id)
            this.options.send(fighter.userId, {
                type: 'MATCH_FOUND',
                matchId: id,
                opponentName: opponent.name,
                opponentIsBot: opponent.kind === 'bot',
                timeLeftMs: lineupMs
            })
        })

        if (this.ready(match)) this.startMatch(id)
        return id
    }

    setLineup(userId: number, matchId: string, lineup: Lineup) {
        const match = this.seats.get(userId) === matchId ? this.matches.get(matchId) : undefined
        const index = match?.fighters.findIndex(fighter => fighter.kind === 'human' && fighter.userId === userId) ?? -1

        if (!match || index < 0) {
            this.options.send(userId, { type: 'ERROR', code: 'UNKNOWN_MATCH', message: 'Match introuvable' })
            return
        }

        if (match.lineups[index] === null) {
            const participant = toParticipant(match.fighters[index], lineup)
            if (typeof participant === 'string') {
                this.options.send(userId, { type: 'ERROR', code: 'INVALID_LINEUP', message: participant })
                return
            }
            match.lineups[index] = lineup
        }

        this.options.send(userId, { type: 'LINEUP_SET', matchId })
        if (this.ready(match)) this.startMatch(matchId)
    }

    cancel(userId: number) {
        const matchId = this.seats.get(userId)
        const match = matchId === undefined ? undefined : this.matches.get(matchId)
        if (!match) return

        this.close(match)
        for (const fighter of match.fighters) {
            if (fighter.kind !== 'human' || fighter.userId === userId) continue
            this.options.send(fighter.userId, {
                type: 'MATCH_CANCELLED',
                matchId: match.id,
                message: 'Ton adversaire a quitté la mise en place'
            })
        }
    }

    private ready(match: Pending): boolean {
        return match.lineups.every(lineup => lineup !== null)
    }

    private botLineup(fighter: Fighter): Lineup | null {
        return fighter.kind === 'bot' ? randomLineup(fighter.deck, Math.random) : null
    }

    private close(match: Pending) {
        clearTimeout(match.timer)
        this.matches.delete(match.id)
        for (const fighter of match.fighters) {
            if (fighter.kind === 'human') this.seats.delete(fighter.userId)
        }
    }

    private startMatch(matchId: string) {
        const match = this.matches.get(matchId)
        if (!match) return
        this.close(match)

        const participants = match.fighters.map((fighter, index) => {
            const chosen = match.lineups[index] ?? randomLineup(fighter.deck, Math.random)
            const participant = chosen === null ? 'Cartes de départ impossibles' : toParticipant(fighter, chosen)
            return typeof participant === 'string' ? null : participant
        })

        const [first, second] = participants
        if (!first || !second) {
            console.error(`Mise en place impossible pour le match ${matchId}`)
            this.fail(match, 'SERVER_ERROR', 'Erreur serveur')
            return
        }

        try {
            this.options.createRoom(first, second, match.ranked)
        } catch (err) {
            if (err instanceof BattleError) {
                this.fail(match, err.code, err.message)
                return
            }
            console.error('Combat non lancé après la mise en place', err)
            this.fail(match, 'SERVER_ERROR', 'Erreur serveur')
        }
    }

    private fail(match: Pending, code: ErrorCode, message: string) {
        for (const fighter of match.fighters) {
            if (fighter.kind !== 'human') continue
            this.options.send(fighter.userId, { type: 'MATCH_CANCELLED', matchId: match.id, message })
            this.options.send(fighter.userId, { type: 'ERROR', code, message })
        }
    }
}
