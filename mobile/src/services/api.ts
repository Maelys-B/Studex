import { API_URL } from '@/config'

const TIMEOUT_MS = 5000

type ApiResponse = {
    status: number
    json: unknown
}

export class SessionExpiredError extends Error {}

export async function request(path: string, init: RequestInit): Promise<ApiResponse> {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
    try {
        const response = await fetch(`${API_URL}/api/${path}`, { ...init, signal: controller.signal })
        const json: unknown = await response.json().catch(() => null)
        return { status: response.status, json }
    } catch {
        throw new Error('Impossible de joindre le serveur')
    } finally {
        clearTimeout(timer)
    }
}

export async function requestWithToken(path: string, token: string, init: RequestInit = {}): Promise<ApiResponse> {
    const response = await request(path, {
        ...init,
        headers: { ...init.headers, Authorization: `Bearer ${token}` },
    })
    if (response.status === 401) {
        throw new SessionExpiredError(errorMessage(response.json))
    }
    return response
}

export function toRecord(json: unknown): Record<string, unknown> {
    return typeof json === 'object' && json !== null ? json as Record<string, unknown> : {}
}

export function errorMessage(json: unknown): string {
    const { error } = toRecord(json)
    return typeof error === 'string' ? error : 'Erreur serveur'
}

export async function sendJson(path: string, method: string, token: string, data: object) {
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
