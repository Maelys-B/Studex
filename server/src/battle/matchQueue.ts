import type { ServerMessage } from '../shared/protocol.js'
import type { OpenMatch } from './pendingMatches.js'
import { findPair, needsBot, type QueueEntry } from './queueLogic.js'
import type { Fighter } from './setup.js'

export const TICK_MS = 1000

export type LoadBot = (mmr: number) => Promise<Fighter>

export type QueueOptions = {
    openMatch: OpenMatch,
    loadBot: LoadBot,
    send: (userId: number, message: ServerMessage) => void,
    tickMs?: number
}

type Waiting = QueueEntry & { fighter: Fighter }

export class MatchQueue {
    private waiting = new Map<number, Waiting>()
    private options: QueueOptions
    private timer?: NodeJS.Timeout

    constructor(options: QueueOptions) {
        this.options = options
    }

    start() {
        this.timer = setInterval(() => this.tick(), this.options.tickMs ?? TICK_MS)
        this.timer.unref()
    }

    stop() {
        clearInterval(this.timer)
        this.timer = undefined
    }

    has(userId: number): boolean {
        return this.waiting.has(userId)
    }

    size(): number {
        return this.waiting.size
    }

    waitingIds(): number[] {
        return [...this.waiting.keys()]
    }

    join(userId: number, mmr: number, fighter: Fighter, now = Date.now(), avoid?: ReadonlySet<number>) {
        this.waiting.set(userId, { userId, mmr, joinedAt: now, fighter, avoid })
        this.options.send(userId, { type: 'QUEUE_JOINED' })
        this.tick(now)
    }

    leave(userId: number): boolean {
        if (!this.waiting.delete(userId)) return false
        this.options.send(userId, { type: 'QUEUE_LEFT' })
        return true
    }

    tick(now = Date.now()) {
        for (let pair = this.nextPair(now); pair; pair = this.nextPair(now)) {
            const [first, second] = pair
            this.waiting.delete(first.userId)
            this.waiting.delete(second.userId)
            this.open(() => this.options.openMatch(first.fighter, second.fighter, true), [first, second])
        }

        for (const entry of [...this.waiting.values()]) {
            if (!needsBot(entry, now)) continue
            this.waiting.delete(entry.userId)
            void this.openAgainstBot(entry)
        }
    }

    private nextPair(now: number) {
        return findPair([...this.waiting.values()], now)
    }

    private async openAgainstBot(entry: Waiting) {
        try {
            const bot = await this.options.loadBot(entry.mmr)
            this.open(() => this.options.openMatch(entry.fighter, bot, false), [entry])
        } catch (err) {
            console.error('Bot de remplacement indisponible', err)
            this.options.send(entry.userId, { type: 'QUEUE_LEFT' })
            this.options.send(entry.userId, { type: 'ERROR', code: 'SERVER_ERROR', message: 'Erreur serveur' })
        }
    }

    private open(create: () => string, entries: Waiting[]) {
        try {
            create()
        } catch (err) {
            console.error('Match de la file non ouvert', err)
            for (const entry of entries) {
                this.options.send(entry.userId, { type: 'QUEUE_LEFT' })
                this.options.send(entry.userId, { type: 'ERROR', code: 'SERVER_ERROR', message: 'Erreur serveur' })
            }
        }
    }
}
