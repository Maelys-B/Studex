import { prisma, type Db } from '../lib/prisma.js'

export const passwordResetRepository = {
    findByTokenHash(tokenHash: string) {
        return prisma.passwordReset.findUnique({
            where: { token_hash: tokenHash },
            select: { user_id: true, expires_at: true },
        })
    },

    findSentAt(userId: number) {
        return prisma.passwordReset.findUnique({ where: { user_id: userId }, select: { sent_at: true } })
    },

    upsert(db: Db, userId: number, tokenHash: string, expiresAt: Date, sentAt: Date) {
        const data = { token_hash: tokenHash, expires_at: expiresAt, sent_at: sentAt }
        return db.passwordReset.upsert({
            where: { user_id: userId },
            create: { user_id: userId, ...data },
            update: data,
            select: { user_id: true },
        })
    },

    delete(db: Db, userId: number) {
        return db.passwordReset.deleteMany({ where: { user_id: userId } })
    },
}
