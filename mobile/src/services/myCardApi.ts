import { errorMessage, requestWithToken, toRecord } from '@/services/api'
import type { MyCard } from '@/types'

export async function fetchMyCard(token: string): Promise<MyCard | null> {
    const { status, json } = await requestWithToken('cards/mine', token)
    if (status === 404) return null
    if (status !== 200) {
        throw new Error(errorMessage(json))
    }
    return { position_collection: 0, description: null, image: null, hp: null, ...toRecord(json) } as MyCard
}
