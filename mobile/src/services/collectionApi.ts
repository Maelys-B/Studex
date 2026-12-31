import { errorMessage, requestWithToken } from '@/services/api'
import type { OwnedCard } from '@/types'

export async function fetchCollection(token: string): Promise<OwnedCard[]> {
    const { status, json } = await requestWithToken('collection', token)
    if (status === 403) {
        throw new Error('Pour voir ta collection, crée ta carte étudiante sur le site. Si elle a été refusée, modifie-la.')
    }
    if (status !== 200 || !Array.isArray(json)) {
        throw new Error(errorMessage(json))
    }
    return json as OwnedCard[]
}
