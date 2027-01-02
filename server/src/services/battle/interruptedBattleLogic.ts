import type { Participant } from '../../battle/room.js'

export type ActiveBattle = {
    id: string,
    playerAId: number | null,
    playerBId: number | null,
    botId: string | null,
    ranked: boolean,
    seed: number,
    startedAt: string
}

function userIdOf(participant: Participant): number | null {
    return participant.kind === 'human' ? participant.setup.userId : null
}

export function toActiveBattle(id: string, players: [Participant, Participant], ranked: boolean, seed: number, startedAt: Date): ActiveBattle {
    const bot = players.find(player => player.kind === 'bot')
    return {
        id,
        playerAId: userIdOf(players[0]),
        playerBId: userIdOf(players[1]),
        botId: bot?.kind === 'bot' ? bot.id : null,
        ranked,
        seed,
        startedAt: startedAt.toISOString()
    }
}

function isUserId(value: unknown): value is number | null {
    return value === null || Number.isInteger(value)
}

export function parseActiveBattle(raw: string): ActiveBattle | null {
    let data: unknown
    try {
        data = JSON.parse(raw)
    } catch {
        return null
    }
    if (typeof data !== 'object' || data === null) return null

    const { id, playerAId, playerBId, botId, ranked, seed, startedAt } = data as Record<string, unknown>
    if (typeof id !== 'string' || !isUserId(playerAId) || !isUserId(playerBId)) return null
    if (botId !== null && typeof botId !== 'string') return null
    if (typeof ranked !== 'boolean' || typeof seed !== 'number' || !Number.isInteger(seed) || typeof startedAt !== 'string') return null
    if (Number.isNaN(Date.parse(startedAt))) return null

    return { id, playerAId, playerBId, botId, ranked, seed, startedAt }
}

export function toInterruptedBattle(entry: ActiveBattle, endedAt: Date) {
    return {
        id: entry.id,
        player_a_id: entry.playerAId,
        player_b_id: entry.playerBId,
        bot_id: entry.botId,
        result: 'draw' as const,
        normal_finish: false,
        ranked: entry.ranked,
        seed: entry.seed,
        turns: 0,
        log: { actions: [] },
        started_at: new Date(entry.startedAt),
        ended_at: endedAt
    }
}
