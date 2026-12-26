import { useEffect, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { BattleContext } from '../hooks/battleContext'
import { useBattle } from '../hooks/useBattle'
import { RateLimitToast } from './RateLimitToast'
import { BlockedNotice } from './BlockedNotice'

type BattleProviderProps = {
    children: ReactNode
}

export function BattleProvider({ children }: BattleProviderProps) {
    const battle = useBattle()
    const navigate = useNavigate()
    const { pathname } = useLocation()
    const matchId = battle.match?.matchId
    const fighting = battle.battle !== null || battle.match !== null

    useEffect(() => {
        if (matchId) navigate('/battle')
    }, [matchId, navigate])

    return (
        <BattleContext.Provider value={battle}>
            {children}
            <RateLimitToast error={battle.error} />
            {pathname === '/battle' && !fighting && (
                <BlockedNotice key={battle.blockedUntil} blockedUntil={battle.blockedUntil} />
            )}
        </BattleContext.Provider>
    )
}
