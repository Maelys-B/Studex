import { API_URL } from '@/config'

const TIMEOUT_MS = 5000

export type User = {
    username: string
    coins: number
}

type AuthResponse = {
    status: number
    json: Record<string, unknown>
}

export class SessionExpiredError extends Error {}

async function requestAuth(route: string, init: RequestInit): Promise<AuthResponse> {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
    try {
        const response = await fetch(`${API_URL}/api/auth/${route}`, { ...init, signal: controller.signal })
        const json = await response.json().catch(() => null)
        return { status: response.status, json: json ?? {} }
    } catch {
        throw new Error('Impossible de joindre le serveur')
    } finally {
        clearTimeout(timer)
    }
}

function errorMessage(json: Record<string, unknown>): string {
    return typeof json.error === 'string' ? json.error : 'Erreur serveur'
}

function toUser(value: unknown): User {
    const { username, coins } = (value ?? {}) as Record<string, unknown>
    if (typeof username !== 'string' || typeof coins !== 'number') {
        throw new Error('Erreur serveur')
    }
    return { username, coins }
}

export async function login(email: string, password: string): Promise<{ token: string, user: User }> {
    const { json } = await requestAuth('login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
    })
    if (typeof json.token !== 'string') {
        throw new Error(errorMessage(json))
    }
    return { token: json.token, user: toUser(json.user) }
}

export async function fetchProfile(token: string): Promise<User> {
    const { status, json } = await requestAuth('profile', {
        headers: { Authorization: `Bearer ${token}` },
    })
    if (status === 401) {
        throw new SessionExpiredError(errorMessage(json))
    }
    if (status !== 200) {
        throw new Error(errorMessage(json))
    }
    return toUser(json.user)
}
