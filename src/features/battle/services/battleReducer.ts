import type { BattleEvent } from '@shared/type'
import type { BattleSnapshot, ErrorCode, ServerMessage, StudentCardView } from '@shared/protocol'

export type BattleAction = ServerMessage | { type: 'DISMISS_RESULT' }

export type MatchInfo = {
    matchId: string,
    opponentName: string,
    opponentIsBot: boolean,
    timeLeftMs: number
}

export type BattleClientState = {
    battle: BattleSnapshot | null,
    queueing: boolean,
    searching: number | null,
    match: MatchInfo | null,
    lineupSet: boolean,
    opponentName: string | null,
    opponentIsBot: boolean,
    opponentCard: StudentCardView | null,
    opponentConnected: boolean,
    events: BattleEvent[],
    error: { code: ErrorCode, message: string } | null,
    notice: string | null
}

export const initialBattleState: BattleClientState = {
    battle: null,
    queueing: false,
    searching: null,
    match: null,
    lineupSet: false,
    opponentName: null,
    opponentIsBot: false,
    opponentCard: null,
    opponentConnected: true,
    events: [],
    error: null,
    notice: null
}

export function battleReducer(state: BattleClientState, message: BattleAction): BattleClientState {
    switch (message.type) {
        case 'DISMISS_RESULT':
            return state.battle && state.battle.view.result !== null
                ? { ...state, battle: null, events: [], notice: null }
                : state
        case 'QUEUE_JOINED':
            return { ...state, queueing: true, searching: null, error: null, notice: null }
        case 'QUEUE_LEFT':
            return { ...state, queueing: false, searching: null }
        case 'QUEUE_STATUS':
            return state.queueing ? { ...state, searching: message.searching } : state
        case 'MATCH_FOUND':
            return {
                ...state,
                queueing: false,
                match: {
                    matchId: message.matchId,
                    opponentName: message.opponentName,
                    opponentIsBot: message.opponentIsBot,
                    timeLeftMs: message.timeLeftMs
                },
                opponentCard: null,
                lineupSet: false,
                battle: null,
                opponentName: message.opponentName,
                opponentIsBot: message.opponentIsBot,
                events: [],
                error: null,
                notice: null
            }
        case 'LINEUP_SET':
            return state.match?.matchId === message.matchId ? { ...state, lineupSet: true } : state
        case 'MATCH_CANCELLED':
            return { ...state, match: null, lineupSet: false, notice: message.message }
        case 'BATTLE_STATE':
            return {
                ...state,
                queueing: false,
                match: null,
                lineupSet: false,
                battle: message.battle,
                opponentName: message.opponentName,
                opponentIsBot: message.opponentIsBot,
                opponentCard: message.opponentCard,
                opponentConnected: true,
                events: [],
                error: null
            }
        case 'BATTLE_UPDATE':
            if (state.battle && message.battle.seq <= state.battle.seq) return state
            return { ...state, battle: message.battle, events: message.events, error: null }
        case 'OPPONENT_CONNECTION':
            return { ...state, opponentConnected: message.connected }
        case 'ERROR':
            return { ...state, error: { code: message.code, message: message.message }}
        default:
            return state
    }
}
