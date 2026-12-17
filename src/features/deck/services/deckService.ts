import type { Deck } from '../types'

const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` })

export async function fetchDeck(): Promise<Deck> {
    const response = await fetch('/api/deck', { headers: authHeaders() })
    if (!response.ok) {
        throw new Error('Impossible de récupérer ton deck')
    }
    return response.json()
}

export async function saveDeck(cardIds: number[]): Promise<Deck> {
    const response = await fetch('/api/deck', {
        method: 'PUT',
        headers: { ...authHeaders(), 'Content-Type': 'application/json' },
        body: JSON.stringify({ cardIds }),
    })

    const json = await response.json()
    if (!response.ok) {
        throw new Error(json.error)
    }
    return json
}
