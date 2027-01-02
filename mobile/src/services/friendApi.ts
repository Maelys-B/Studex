import { errorMessage, requestWithToken, sendJson } from '@/services/api'
import type { Friend, FriendRequest, PlayerResult } from '@/types'

async function fetchList<T>(path: string, token: string): Promise<T[]> {
    const { status, json } = await requestWithToken(path, token)
    if (status !== 200 || !Array.isArray(json)) {
        throw new Error(errorMessage(json))
    }
    return json as T[]
}

export const fetchFriends = (token: string) =>
    fetchList<Friend>('friends', token)

export const fetchFriendRequests = (token: string) =>
    fetchList<FriendRequest>('friends/requests', token)

export const searchPlayers = (token: string, query: string) =>
    fetchList<PlayerResult>(`friends/search?q=${encodeURIComponent(query)}`, token)

export async function sendFriendRequest(token: string, userId: number): Promise<void> {
    await sendJson('friends/requests', 'POST', token, { userId })
}

export async function answerFriendRequest(token: string, requestId: number, answer: 'accepted' | 'rejected'): Promise<void> {
    await sendJson(`friends/requests/${requestId}`, 'PATCH', token, { status: answer })
}

export async function removeFriend(token: string, userId: number): Promise<void> {
    const { status, json } = await requestWithToken(`friends/${userId}`, token, { method: 'DELETE' })
    if (status !== 204) {
        throw new Error(errorMessage(json))
    }
}
