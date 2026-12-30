import { API_URL } from '@/config'

const TIMEOUT_MS = 10000

async function postAuth(route: string, data: object): Promise<Record<string, unknown>> {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
    try {
        const response = await fetch(`${API_URL}/api/auth/${route}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
            signal: controller.signal,
        })
        const json: Record<string, unknown> | null = await response.json().catch(() => null)
        if (!response.ok || !json) {
            return { error: typeof json?.error === 'string' ? json.error : 'Erreur serveur' }
        }
        return json
    } catch {
        return { error: 'Impossible de joindre le serveur' }
    } finally {
        clearTimeout(timer)
    }
}

export async function login(email: string, password: string): Promise<string> {
    const json = await postAuth('login', { email, password })
    if (typeof json.token !== 'string') {
        throw new Error(typeof json.error === 'string' ? json.error : 'Erreur serveur')
    }
    return json.token
}
