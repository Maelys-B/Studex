import { createContext, useContext } from 'react'
import type { BattleApi } from './useBattle'

export const BattleContext = createContext<BattleApi | null>(null)

export function useBattleApi(): BattleApi {
    const api = useContext(BattleContext)
    if (!api) throw new Error('useBattleApi doit être utilisé dans un BattleProvider')
    return api
}
