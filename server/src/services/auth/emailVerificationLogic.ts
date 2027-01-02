import { createHash } from 'node:crypto'

export const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000

export const RESEND_COOLDOWN_MS = 60 * 1000

const LABEL_REGEX = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/

export function emailDomain(email: string): string | null {
    const at = email.lastIndexOf('@')
    if (at <= 0) return null

    const domain = email.slice(at + 1).trim().toLowerCase()
    const labels = domain.split('.')
    if (labels.length < 2 || !labels.every(label => LABEL_REGEX.test(label))) return null

    return domain
}

export function domainCandidates(domain: string): string[] {
    const labels = domain.split('.')
    const candidates: string[] = []
    for (let i = 0; i <= labels.length - 2; i++) {
        candidates.push(labels.slice(i).join('.'))
    }
    return candidates
}

export type SchoolDomainRow = {
    domain: string
    school_name: string
    blocked: boolean
}

export function pickSchool(candidates: string[], rows: SchoolDomainRow[]): SchoolDomainRow | null {
    const matches = candidates
        .map(candidate => rows.find(row => row.domain === candidate))
        .filter((row): row is SchoolDomainRow => row !== undefined)

    if (matches.some(row => row.blocked)) return null
    return matches[0] ?? null
}

export function hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex')
}

export function verificationExpiry(now: Date): Date {
    return new Date(now.getTime() + VERIFICATION_TTL_MS)
}

export function isExpired(expiresAt: Date, now: Date): boolean {
    return now.getTime() >= expiresAt.getTime()
}

export function canResend(sentAt: Date, now: Date): boolean {
    return now.getTime() - sentAt.getTime() >= RESEND_COOLDOWN_MS
}
