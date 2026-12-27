import type { BattleEvent } from '@shared/type'
import type { BattleSnapshot, ErrorCode, ServerMessage, StudentCardView } from '@shared/protocol'

export type BattleAction = ServerMessage | { type: 'DISMISS_RESULT' } | { type: 'DISMISS_INVITE_NOTICE' }

export type MatchInfo = {
    matchId: string,
    opponentName: string,
    opponentIsBot: boolean,
    timeLeftMs: number
}

export type SentInvite = {
    inviteId: string,
    friendId: number,
    friendName: string
}

export type ReceivedInvite = {
    inviteId: string,
    fromId: number,
    fromName: string
}

export type BattleClientState = {
    battle: BattleSnapshot | null,
    queueing: boolean,
    sentInvite: SentInvite | null,
    invites: ReceivedInvite[],
    inviteNotice: string | null,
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
    sentInvite: null,
    invites: [],
    inviteNotice: null,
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
        case 'DISMISS_INVITE_NOTICE':
            return state.inviteNotice === null ? state : { ...state, inviteNotice: null }
        case 'INVITE_SENT':
            return {
                ...state,
                sentInvite: { inviteId: message.inviteId, friendId: message.friendId, friendName: message.friendName },
                inviteNotice: null,
                error: null
            }
        case 'INVITE_RECEIVED':
            return state.invites.some(invite => invite.inviteId === message.inviteId)
                ? state
                : {
                    ...state,
                    invites: [
                        ...state.invites,
                        { inviteId: message.inviteId, fromId: message.fromId, fromName: message.fromName }
                    ],
                    inviteNotice: null
                }
        case 'INVITE_CLOSED':
            return {
                ...state,
                sentInvite: state.sentInvite?.inviteId === message.inviteId ? null : state.sentInvite,
                invites: state.invites.filter(invite => invite.inviteId !== message.inviteId),
                inviteNotice: message.message
            }
        case 'QUEUE_JOINED':
            return { ...state, queueing: true, error: null, notice: null }
        case 'QUEUE_LEFT':
            return { ...state, queueing: false }
        case 'MATCH_FOUND':
            return {
                ...state,
                queueing: false,
                sentInvite: null,
                invites: [],
                inviteNotice: null,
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
