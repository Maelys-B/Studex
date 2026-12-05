type ComparableCard = {
    name: string,
    subtitle: string | null,
    color: string | null,
    avatar: unknown
}

function sameAvatar(current: unknown, next: unknown): boolean {
    if (typeof current !== 'object' || current === null || typeof next !== 'object' || next === null) return current === next
    const a = current as Record<string, unknown>
    const b = next as Record<string, unknown>
    const keys = new Set([...Object.keys(a), ...Object.keys(b)])
    return [...keys].every(key => a[key] === b[key])
}

export function isSameStudentCard(current: ComparableCard, next: ComparableCard): boolean {
    return current.name === next.name
        && (current.subtitle ?? '') === (next.subtitle ?? '')
        && (current.color ?? '') === (next.color ?? '')
        && sameAvatar(current.avatar, next.avatar)
}
