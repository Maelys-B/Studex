import { prisma } from '../lib/prisma.js'
import type { AbuseKind } from '../generated/prisma/client.js'

export type AbuseSummary = {
    userId: number,
    username: string,
    kind: AbuseKind,
    count: number,
    lastAt: Date,
}

export const abuseReportRepository = {
    create(userId: number, kind: AbuseKind) {
        return prisma.abuseReport.create({ data: { user_id: userId, kind } })
    },

    async summary(): Promise<AbuseSummary[]> {
        const groups = await prisma.abuseReport.groupBy({
            by: ['user_id', 'kind'],
            _count: { _all: true },
            _max: { created_at: true },
        })
        const users = await prisma.user.findMany({
            where: { id: { in: groups.map(group => group.user_id) } },
            select: { id: true, username: true },
        })
        const names = new Map(users.map(user => [user.id, user.username]))
        return groups.map(group => ({
            userId: group.user_id,
            username: names.get(group.user_id) ?? '',
            kind: group.kind,
            count: group._count._all,
            lastAt: group._max.created_at ?? new Date(0),
        }))
    },
}
