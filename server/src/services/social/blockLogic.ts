export type BlockLink = { blocker_id: number, blocked_id: number }

export function hiddenUserIds(userId: number, links: BlockLink[]): Set<number> {
    const hidden = new Set<number>()
    for (const link of links) {
        if (link.blocker_id === userId) hidden.add(link.blocked_id)
        else if (link.blocked_id === userId) hidden.add(link.blocker_id)
    }
    return hidden
}

export function isBlockedBetween(a: number, b: number, links: BlockLink[]): boolean {
    return hiddenUserIds(a, links).has(b)
}
