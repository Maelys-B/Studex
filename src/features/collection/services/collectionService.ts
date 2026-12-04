import type { Rarity } from '../../boosters/types'
import type { EvolutionResult, OwnedCard } from '../types'

const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` })

export async function fetchCollection(): Promise<OwnedCard[]> {
    const response = await fetch('/api/collection', { headers: authHeaders() })
    if (!response.ok) {
        throw new Error('Impossible de récupérer la collection')
    }
    return response.json()
}

export async function sellCards(cardId: number, rarity: Rarity, count: number): Promise<{ earned: number, coins: number }> {
    const response = await fetch('/api/collection/sell', {
        method: 'POST',
        headers: {...authHeaders(), 'Content-Type': 'application/json',},
        body: JSON.stringify({ cardId, rarity, count }),
    })

    const json = await response.json()
    if (!response.ok) {
        throw new Error(json.error)
    }
    return json
}

export async function evolveCard(cardId: number, rarity: Rarity): Promise<EvolutionResult> {
    const response = await fetch('/api/collection/evolve', {
        method: 'POST',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ cardId, rarity }),
    })

    const json = await response.json()
    if (!response.ok) {
        throw new Error(json.error)
    }
    return json
}
