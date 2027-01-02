export const RESET_TTL_MS = 60 * 60 * 1000

export const RESET_COOLDOWN_MS = 60 * 1000

export function resetExpiry(now: Date): Date {
    return new Date(now.getTime() + RESET_TTL_MS)
}

export function canRequestReset(sentAt: Date, now: Date): boolean {
    return now.getTime() - sentAt.getTime() >= RESET_COOLDOWN_MS
}

export function isTokenCurrent(tokenVersion: number | undefined, currentVersion: number): boolean {
    return (tokenVersion ?? 0) === currentVersion
}
