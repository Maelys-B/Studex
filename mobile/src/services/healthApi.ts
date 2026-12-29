import { API_URL } from '@/config'

const TIMEOUT_MS = 5000

export async function isServerReachable(): Promise<boolean> {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
    try {
        const response = await fetch(`${API_URL}/api/health`, { signal: controller.signal })
        return response.ok
    } catch {
        return false
    } finally {
        clearTimeout(timer)
    }
}
