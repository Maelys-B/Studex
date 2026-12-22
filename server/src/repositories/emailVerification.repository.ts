import { prisma, type Db } from '../lib/prisma.js'

export const emailVerificationRepository = {
    findByTokenHash(tokenHash: string) {
        return prisma.emailVerification.findUnique({
            where: { token_hash: tokenHash },
            select: { user_id: true, expires_at: true },
        })
    },

    findSentAt(userId: number) {
        return prisma.emailVerification.findUnique({ where: { user_id: userId }, select: { sent_at: true } })
    },

    upsert(db: Db, userId: number, tokenHash: string, expiresAt: Date, sentAt: Date) {
        const data = { token_hash: tokenHash, expires_at: expiresAt, sent_at: sentAt }
        return db.emailVerification.upsert({
            where: { user_id: userId },
            create: { user_id: userId, ...data },
            update: data,
            select: { user_id: true },
        })
    },

    delete(db: Db, userId: number) {
        return db.emailVerification.deleteMany({ where: { user_id: userId } })
    },
}
