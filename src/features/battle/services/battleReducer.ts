import type { BattleEvent } from '@shared/type'
import type { BattleSnapshot, ErrorCode, ServerMessage } from '@shared/protocol'

export type BattleClientState = {
    battle: BattleSnapshot | null,
    opponentName: string | null,
    opponentIsBot: boolean,
    opponentConnected: boolean,
    events: BattleEvent[],
    error: { code: ErrorCode, message: string } | null
}

export const initialBattleState: BattleClientState = {
    battle: null,
    opponentName: null,
    opponentIsBot: false,
    opponentConnected: true,
    events: [],
    error: null
}

export function battleReducer(state: BattleClientState, message: ServerMessage): BattleClientState {
    switch (message.type) {
        case 'BATTLE_STATE':
            return {
                ...state,
                battle: message.battle,
                opponentName: message.opponentName,
                opponentIsBot: message.opponentIsBot,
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