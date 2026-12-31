import { errorMessage, requestWithToken } from '@/services/api'
import type { BoosterStatus, OpenedBooster } from '@/types'

export async function fetchBoosterStatus(token: string): Promise<BoosterStatus> {
    const { status, json } = await requestWithToken('boosters', token)
    if (status !== 200) {
        throw new Error(errorMessage(json))
    }
    return json as BoosterStatus
}

export async function openBooster(token: string): Promise<OpenedBooster | null> {
    const { status, json } = await requestWithToken('boosters/open', token, { method: 'POST' })
    if (status === 409) return null
    if (status !== 200) {
        throw new Error(errorMessage(json))
    }
    return json as OpenedBooster
}
