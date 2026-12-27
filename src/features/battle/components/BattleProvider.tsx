import { useEffect, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { BattleContext } from '../hooks/battleContext'
import { useBattle } from '../hooks/useBattle'
import { InviteInbox } from './InviteInbox'

type BattleProviderProps = {
    children: ReactNode
}

export function BattleProvider({ children }: BattleProviderProps) {
    const battle = useBattle()
    const navigate = useNavigate()
    const matchId = battle.match?.matchId

    useEffect(() => {
        if (matchId) navigate('/battle')
    }, [matchId, navigate])

    return (
        <BattleContext.Provider value={battle}>
            {children}
            <InviteInbox />
        </BattleContext.Provider>
    )
}
