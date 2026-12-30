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

export class AuthError extends Error {
    code?: string

    constructor(message: string, code?: string) {
        super(message)
        this.code = code
    }
}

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

async function postAuth(route: string, data: object): Promise<Record<string, unknown>> {
    const { status, json } = await requestAuth(route, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    })
    if (status < 200 || status >= 300) {
        throw new AuthError(errorMessage(json), typeof json.code === 'string' ? json.code : undefined)
    }
    return json
}

function toUser(value: unknown): User {
    const { username, coins } = (value ?? {}) as Record<string, unknown>
    if (typeof username !== 'string' || typeof coins !== 'number') {
        throw new Error('Erreur serveur')
    }
    return { username, coins }
}

export async function login(email: string, password: string): Promise<{ token: string, user: User }> {
    const json = await postAuth('login', { email, password })
    if (typeof json.token !== 'string') {
        throw new Error(errorMessage(json))
    }
    return { token: json.token, user: toUser(json.user) }
}

export async function register(email: string, password: string, username: string): Promise<string> {
    const json = await postAuth('register', { email, password, username })
    if (typeof json.email !== 'string') {
        throw new Error(errorMessage(json))
    }
    return json.email
}

export async function resendVerification(email: string): Promise<string> {
    const json = await postAuth('resend-verification', { email })
    if (typeof json.message !== 'string') {
        throw new Error(errorMessage(json))
    }
    return json.message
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
