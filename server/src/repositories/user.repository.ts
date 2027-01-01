import { prisma, type Db } from '../lib/prisma.js'

const publicFields = { id: true, username: true, email: true, role: true, coins: true } as const

export const userRepository = {
    findRole(id: number) {
        return prisma.user.findUnique({ where: { id }, select: { role: true } })
    },

    findPublicById(id: number) {
        return prisma.user.findUnique({ where: { id }, select: publicFields })
    },

    findByEmail(email: string) {
        return prisma.user.findUnique({ where: { email } })
    },

    findVerificationStatus(email: string) {
        return prisma.user.findUnique({ where: { email }, select: { id: true, username: true, email_verified: true } })
    },

    markEmailVerified(db: Db, id: number) {
        return db.user.update({ where: { id }, data: { email_verified: true }, select: { ...publicFields, token_version: true } })
    },

    findTokenVersion(id: number) {
        return prisma.user.findUnique({ where: { id }, select: { token_version: true } })
    },

    resetPassword(db: Db, id: number, password: string) {
        return db.user.update({
            where: { id },
            data: { password, token_version: { increment: 1 } },
            select: { id: true },
        })
    },

    requestDeletion(id: number, requestedAt: Date) {
        return prisma.user.update({
            where: { id },
            data: { deletion_requested_at: requestedAt, token_version: { increment: 1 } },
            select: { id: true },
        })
    },

    cancelDeletion(id: number) {
        return prisma.user.updateMany({
            where: { id, deletion_requested_at: { not: null } },
            data: { deletion_requested_at: null },
        })
    },

    findDueForDeletion(cutoff: Date) {
        return prisma.user.findMany({ where: { deletion_requested_at: { lte: cutoff } }, select: { id: true } })
    },

    deleteIfDue(db: Db, id: number, cutoff: Date) {
        return db.user.deleteMany({ where: { id, deletion_requested_at: { lte: cutoff } } })
    },

    findUsername(id: number) {
        return prisma.user.findUnique({ where: { id }, select: { id: true, username: true } })
    },

    findForBattle(id: number) {
        return prisma.user.findUnique({ where: { id }, select: { id: true, username: true, mmr: true } })
    },

    findRating(db: Db, id: number) {
        return db.user.findUnique({ where: { id }, select: { mmr: true, ranked_battles: true } })
    },

    updateRating(db: Db, id: number, mmr: number) {
        return db.user.update({
            where: { id },
            data: { mmr, ranked_battles: { increment: 1 } },
            select: { id: true },
        })
    },

    searchByUsernamePrefix(prefix: string, exceptUserIds: number[], limit: number) {
        return prisma.user.findMany({
            where: {
                username: { startsWith: prefix.replace(/[\\%_]/g, '\\$&') },
                id: { notIn: exceptUserIds },
                deletion_requested_at: null,
            },
            select: { id: true, username: true },
            orderBy: { username: 'asc' },
            take: limit,
        })
    },

    findFriends(userId: number) {
        return prisma.user.findMany({
            where: {
                OR: [
                    { sentFriendRequests: { some: { addressee_id: userId, status: 'accepted' } } },
                    { receivedFriendRequests: { some: { requester_id: userId, status: 'accepted' } } },
                ],
            },
            select: { id: true, username: true },
            orderBy: { username: 'asc' },
        })
    },

    findAdminEmails() {
        return prisma.user.findMany({ where: { role: 'admin' }, select: { email: true } })
    },

    findPassword(id: number) {
        return prisma.user.findUnique({ where: { id }, select: { password: true } })
    },

    async isEmailTaken(email: string, exceptUserId?: number) {
        const user = await prisma.user.findFirst({
            where: { email, ...(exceptUserId !== undefined && { id: { not: exceptUserId } }) },
            select: { id: true },
        })
        return user !== null
    },

    create(db: Db, data: { email: string, password: string, username: string }) {
        return db.user.create({ data, select: publicFields })
    },

    updateUsername(id: number, username: string) {
        return prisma.user.update({ where: { id }, data: { username }, select: publicFields })
    },

    updatePassword(id: number, password: string) {
        return prisma.user.update({ where: { id }, data: { password }, select: { id: true } })
    },

    findCoins(db: Db, id: number) {
        return db.user.findUnique({ where: { id }, select: { coins: true } })
    },

    addCoins(db: Db, id: number, amount: number) {
        return db.user.update({ where: { id }, data: { coins: { increment: amount } }, select: { coins: true } })
    },

    removeCoins(db: Db, id: number, amount: number) {
        return db.user.updateMany({ where: { id, coins: { gte: amount } }, data: { coins: { decrement: amount } } })
    },
}
