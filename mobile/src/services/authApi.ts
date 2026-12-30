import { errorMessage, request, requestWithToken, toRecord } from '@/services/api'

export type User = {
    username: string
    coins: number
}

export class AuthError extends Error {
    code?: string

    constructor(message: string, code?: string) {
        super(message)
        this.code = code
    }
}

async function postAuth(route: string, data: object): Promise<Record<string, unknown>> {
    const response = await request(`auth/${route}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
    })
    const json = toRecord(response.json)
    if (response.status < 200 || response.status >= 300) {
        throw new AuthError(errorMessage(json), typeof json.code === 'string' ? json.code : undefined)
    }
    return json
}

function toUser(value: unknown): User {
    const { username, coins } = toRecord(value)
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
    const { status, json } = await requestWithToken('auth/profile', token)
    if (status !== 200) {
        throw new Error(errorMessage(json))
    }
    return toUser(toRecord(json).user)
}
