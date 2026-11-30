import { useEffect, useReducer, useState } from 'react'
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

    const playBot = (lineup: Lineup, botId = 'random') => 
        battleSocket.send({ type: 'PLAY_BOT', botId, lineup })

    const play = (action: Action) =>
        state.battle !== null && battleSocket.send({ type: 'ACTION', battleId: state.battle.battleId, seq: state.battle.seq, action})

    const forfeit = () =>
        state.battle !== null && battleSocket.send({ type: 'FORFEIT', battleId: state.battle.battleId })
    
    return { status, ...state, playBot, play, forfeit }
}