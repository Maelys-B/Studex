import { useEffect, type ReactNode } from 'react'
import { useNavigate } from 'react-router'
import { BattleContext } from '../hooks/battleContext'
import { useBattle } from '../hooks/useBattle'
import { RateLimitToast } from './RateLimitToast'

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
            <RateLimitToast error={battle.error} />
        </BattleContext.Provider>
    )
}
