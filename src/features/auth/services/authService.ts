import type {User, RegisterData, LoginData, RegisterResult} from "../types.ts"

const API_URL = '/api'

export class AuthError extends Error {
    code?: string

    constructor(message: string, code?: string) {
        super(message)
        this.code = code
    }
}

async function postAuth(route: string, data: object): Promise<Record<string, unknown>> {
    let response: Response
    try {
        response = await fetch(`${API_URL}/auth/${route}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        })
    } catch {
        throw new AuthError('Erreur de connexion au serveur')
    }

    const json = await response.json()

    if (!response.ok) {
        throw new AuthError(json.error, json.code)
    }

    return json
}

function saveSession(json: Record<string, unknown>): User {
    localStorage.setItem('token', String(json.token))
    return json.user as User
}

export async function register(data: RegisterData): Promise<RegisterResult> {
    const json = await postAuth('register', data)
    return { email: String(json.email), school: String(json.school) }
}

export async function login(data: LoginData): Promise<{ deletionCancelled: boolean }> {
    const json = await postAuth('login', data)
    saveSession(json)
    return { deletionCancelled: json.deletionCancelled === true }
}

export async function verifyEmail(token: string): Promise<User> {
    return saveSession(await postAuth('verify-email', { token }))
}

export async function resendVerification(email: string): Promise<string> {
    const json = await postAuth('resend-verification', { email })
    return String(json.message)
}

export async function forgotPassword(email: string): Promise<string> {
    const json = await postAuth('forgot-password', { email })
    return String(json.message)
}

export async function resetPassword(token: string, newPassword: string): Promise<string> {
    const json = await postAuth('reset-password', { token, newPassword })
    return String(json.message)
}

export async function getProfile(): Promise<User> {
    const response = await fetch(`${API_URL}/auth/profile`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
    })

    if (!response.ok) {
        localStorage.removeItem('token')
        throw new Error('Session expirée')
    }

    const json = await response.json()
    return json.user
}
