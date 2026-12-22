import { BOT_AFTER_MS } from '../shared/queue.js'

export const START_WINDOW = 100
export const WINDOW_STEP = 50
export const WINDOW_EVERY_MS = 5000
export const MAX_WINDOW = 400

export type QueueEntry = {
    userId: number,
    mmr: number,
    joinedAt: number,
    avoid?: ReadonlySet<number>
}

export function mmrWindow(waitedMs: number): number {
    const steps = Math.floor(Math.max(0, waitedMs) / WINDOW_EVERY_MS)
    return Math.min(MAX_WINDOW, START_WINDOW + steps * WINDOW_STEP)
}

function accepts(entry: QueueEntry, other: QueueEntry, now: number): boolean {
    if (entry.avoid?.has(other.userId) || other.avoid?.has(entry.userId)) return false
    const window = Math.min(mmrWindow(now - entry.joinedAt), mmrWindow(now - other.joinedAt))
    return Math.abs(entry.mmr - other.mmr) <= window
}

export function findPair<T extends QueueEntry>(entries: T[], now: number): [T, T] | null {
    const waiting = [...entries].sort((a, b) => a.joinedAt - b.joinedAt || a.userId - b.userId)

    for (const entry of waiting) {
        const partner = waiting
            .filter(other => other.userId !== entry.userId && accepts(entry, other, now))
            .sort((a, b) => Math.abs(a.mmr - entry.mmr) - Math.abs(b.mmr - entry.mmr))[0]

        if (partner) return [entry, partner]
    }
    return null
}

export function needsBot(entry: QueueEntry, now: number): boolean {
    return now - entry.joinedAt >= BOT_AFTER_MS
}
