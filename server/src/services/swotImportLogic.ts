import { emailDomain } from './emailVerificationLogic.js'

export const SCHOOL_NAME_MAX_LENGTH = 150

const ACADEMY_REGEX = /^ac-[a-z0-9-]+\.fr$/

export type ImportedDomain = {
    domain: string
    school_name: string
    blocked: boolean
}

export function normalizeDomain(raw: string): string | null {
    return emailDomain(`x@${raw.trim()}`)
}

export function pathToDomain(relativePath: string): string | null {
    const parts = relativePath.replace(/\\/g, '/').split('/')
    const last = parts.pop()
    if (!last || !last.endsWith('.txt')) return null
    parts.push(last.slice(0, -'.txt'.length))
    return normalizeDomain(parts.reverse().join('.'))
}

export function isAcademyDomain(domain: string): boolean {
    return ACADEMY_REGEX.test(domain)
}

export function schoolNameFromFile(content: string, fallback: string): string {
    const firstLine = content.replace(/^\uFEFF/, '').split(/\r?\n/)[0]?.trim() ?? ''
    const name = firstLine === '' ? fallback : firstLine
    return Array.from(name).slice(0, SCHOOL_NAME_MAX_LENGTH).join('')
}

export function buildDomainList(schools: Map<string, string>, refused: Set<string>): ImportedDomain[] {
    const rows = new Map<string, ImportedDomain>()

    for (const [domain, school_name] of schools) {
        rows.set(domain, { domain, school_name, blocked: refused.has(domain) || isAcademyDomain(domain) })
    }
    for (const domain of refused) {
        if (!rows.has(domain)) rows.set(domain, { domain, school_name: domain, blocked: true })
    }

    return [...rows.values()].sort((a, b) => a.domain.localeCompare(b.domain))
}

export function sqlString(value: string): string {
    return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "''")}'`
}
