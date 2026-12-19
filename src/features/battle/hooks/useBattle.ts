import { useCallback, useEffect, useReducer, useState } from 'react'
import type { Action } from '@shared/type'
import type { Lineup } from '@shared/protocol'
import { battleSocket } from '../services/battleSocket'
import { battleReducer, initialBattleState } from '../services/battleReducer'

export function useBattle() {
    const [status, setStatus] = useState(battleSocket.getStatus())
    const [state, dispatch] = useReducer(battleReducer, initialBattleState)

    useEffect(() => {
        const offStatus = battleSocket.onStatus(setStatus)
        const offMessage = battleSocket.onMessage(dispatch)
        battleSocket.start()
        return () => {
            offStatus()
            offMessage()
        }
    }, [])

    const dismissResult = useCallback(() => dispatch({ type: 'DISMISS_RESULT' }), [])

    const joinQueue = () =>
        battleSocket.send({ type: 'JOIN_QUEUE' })

    const leaveQueue = () =>
        battleSocket.send({ type: 'LEAVE_QUEUE' })

    const playBot = (botId: string) =>
        battleSocket.send({ type: 'PLAY_BOT', botId })

    const setLineup = (lineup: Lineup) =>
        state.match !== null && battleSocket.send({ type: 'SET_LINEUP', matchId: state.match.matchId, lineup })

    const play = (action: Action) =>
        state.battle !== null && battleSocket.send({ type: 'ACTION', battleId: state.battle.battleId, seq: state.battle.seq, action})

    const forfeit = () =>
        state.battle !== null && battleSocket.send({ type: 'FORFEIT', battleId: state.battle.battleId })

    return { status, ...state, joinQueue, leaveQueue, playBot, setLineup, play, forfeit, dismissResult }
}

export type BattleApi = ReturnType<typeof useBattle>
