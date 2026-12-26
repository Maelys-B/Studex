import type { Action, BattleEvent, PlayerView, Rarity } from './type.js'

export const TURN_MS = 30000
export const LINEUP_MS = 30000

export const INTRO_MS = 5000

export type Lineup = {
    active: number,
    bench: [number, number]
}

export type ClientMessage =
    | { type: 'AUTH', token: string }
    | { type: 'JOIN_QUEUE' }
    | { type: 'LEAVE_QUEUE' }
    | { type: 'PLAY_BOT', botId: string }
    | { type: 'SET_LINEUP', matchId: string, lineup: Lineup }
    | { type: 'ACTION', battleId: string, seq: number, action: Action }
    | { type: 'FORFEIT', battleId: string }

export type ErrorCode = 
    | 'BAD_MESSAGE'
    | 'RATE_LIMITED'
    | 'UNAUTHORIZED'
    | 'INVALID_LINEUP'
    | 'ALREADY_BUSY'
    | 'UNKNOWN_BOT'
    | 'UNKNOWN_MATCH'
    | 'UNKNOWN_BATTLE'
    | 'STALE_ACTION'
    | 'ILLEGAL_ACTION'
    | 'NOT_READY'
    | 'SERVER_ERROR'

export type StudentCardView = {
    id: number,
    name: string,
    subtitle: string,
    color: string,
    avatar: { pose: number, skin: string, hair: number, eyes: number, mouth: number, outfit: number },
    rarity: Rarity
}

export type BattleSnapshot = {
    battleId: string,
    seq: number,
    view: PlayerView,
    timeLeftMs: number
}

export type ServerMessage =
    | { type: 'AUTH_OK', userId: number }
    | { type: 'QUEUE_JOINED' }
    | { type: 'QUEUE_LEFT' }
    | { type: 'QUEUE_STATUS', searching: number }
    | { type: 'MATCH_FOUND', matchId: string, opponentName: string, opponentIsBot: boolean, timeLeftMs: number }
    | { type: 'LINEUP_SET', matchId: string }
    | { type: 'MATCH_CANCELLED', matchId: string, message: string }
    | { type: 'BATTLE_STATE', opponentName: string, opponentIsBot: boolean, opponentCard: StudentCardView | null, battle: BattleSnapshot }
    | { type: 'BATTLE_UPDATE', battle: BattleSnapshot, events: BattleEvent[] }
    | { type: 'OPPONENT_CONNECTION', battleId: string, connected: boolean }
    | { type: 'REPLACED' }
    | { type: 'BLOCKED', remainingMs: number }
    | { type: 'ERROR', code: ErrorCode, message: string }