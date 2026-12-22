import { prisma, type Db } from '../lib/prisma.js'

export const blockRepository = {
    create(db: Db, blockerId: number, blockedId: number) {
        return db.block.create({ data: { blocker_id: blockerId, blocked_id: blockedId } })
    },

    delete(blockerId: number, blockedId: number) {
        return prisma.block.deleteMany({ where: { blocker_id: blockerId, blocked_id: blockedId } })
    },

    findLinksOf(userId: number) {
        return prisma.block.findMany({
            where: { OR: [{ blocker_id: userId }, { blocked_id: userId }] },
            select: { blocker_id: true, blocked_id: true },
        })
    },

    findBlockedBy(userId: number) {
        return prisma.block.findMany({
            where: { blocker_id: userId },
            select: { blocked: { select: { id: true, username: true } } },
            orderBy: [{ created_at: 'desc' }, { id: 'desc' }],
        })
    },
}
