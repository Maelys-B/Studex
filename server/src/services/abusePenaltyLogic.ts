const SECOND_MS = 1000
const MINUTE_MS = 60 * SECOND_MS
const HOUR_MS = 60 * MINUTE_MS
const DAY_MS = 24 * HOUR_MS
const TIME_ZONE = 'Europe/Paris'

export const STRIKE_WINDOW_SECONDS = 7 * 24 * 60 * 60
export const FIRST_BLOCK_MS = 30 * SECOND_MS
export const SECOND_BLOCK_MS = MINUTE_MS
export const REPORT_FROM_STRIKE = 3

export function msUntilMidnight(now: Date): number {
    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: TIME_ZONE,
        hourCycle: 'h23',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
    }).formatToParts(now)
    const value = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find(part => part.type === type)?.value ?? 0)
    const elapsed = ((value('hour') * 60 + value('minute')) * 60 + value('second')) * SECOND_MS + now.getMilliseconds()
    return DAY_MS - elapsed
}

export function blockDurationMs(strike: number, now: Date): number {
    if (strike <= 1) return FIRST_BLOCK_MS
    if (strike === 2) return SECOND_BLOCK_MS
    return msUntilMidnight(now)
}

export function shouldReportToModeration(strike: number): boolean {
    return strike >= REPORT_FROM_STRIKE
}

export function formatWait(ms: number): string {
    const seconds = Math.ceil(ms / SECOND_MS)
    if (seconds < 60) return `${seconds} s`
    const minutes = Math.ceil(seconds / 60)
    if (minutes < 60) return `${minutes} min`
    return `${Math.ceil(minutes / 60)} h`
}
