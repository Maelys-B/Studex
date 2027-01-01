import { errorMessage, requestWithToken, toRecord } from '@/services/api'
import type { CardForm } from '@/services/cardForm'
import type { CardStatus, MyCard, Talent } from '@/types'

export async function fetchMyCard(token: string): Promise<MyCard | null> {
    const { status, json } = await requestWithToken('cards/mine', token)
    if (status === 404) return null
    if (status !== 200) {
        throw new Error(errorMessage(json))
    }
    return { position_collection: 0, description: null, image: null, hp: null, ...toRecord(json) } as MyCard
}

async function sendJson(path: string, method: string, token: string, data: object) {
    const { status, json } = await requestWithToken(path, token, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    })
    if (status < 200 || status >= 300) {
        throw new Error(errorMessage(json))
    }
    return toRecord(json)
}

function toCardBody({ firstName, lastName, subtitle, color, avatar }: CardForm) {
    return { first_name: firstName, last_name: lastName, subtitle, color, avatar }
}

export async function createMyCard(token: string, form: CardForm, talent: Talent) {
    const { status } = await sendJson('cards/mine', 'POST', token, { ...toCardBody(form), talent })
    return status as CardStatus
}

export async function updateMyCard(token: string, form: CardForm) {
    const { status } = await sendJson('cards/mine', 'PUT', token, toCardBody(form))
    return status as CardStatus
}

export const updateMyTalent = (token: string, talent: Talent) =>
    sendJson('cards/mine/talent', 'PATCH', token, { talent })
