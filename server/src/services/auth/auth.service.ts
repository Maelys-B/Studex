import { randomBytes } from 'node:crypto'
import bcrypt from 'bcryptjs'
import { HttpError } from '../../errors/HttpError.js'
import { isUniqueViolation, prisma } from '../../lib/prisma.js'
import { signToken } from '../../lib/token.js'
import { emailVerificationRepository } from '../../repositories/emailVerification.repository.js'
import { passwordResetRepository } from '../../repositories/passwordReset.repository.js'
import { schoolDomainRepository } from '../../repositories/schoolDomain.repository.js'
import { userRepository } from '../../repositories/user.repository.js'
import type { PublicUser } from '../../types.js'
import { canResend, domainCandidates, hashToken, isExpired, pickSchool, verificationExpiry } from './emailVerificationLogic.js'
import { canRequestReset, resetExpiry } from './passwordResetLogic.js'
import { sendPasswordResetMail } from '../mail/passwordResetMail.js'
import { sendVerificationMail } from '../mail/verificationMail.js'

function newMailToken() {
    const token = randomBytes(32).toString('base64url')
    return { token, tokenHash: hashToken(token) }
}

function sendInBackground(sending: Promise<void>, mailName: string) {
    sending.catch(err => console.error(`Envoi du mail de ${mailName} échoué :`, err instanceof Error ? err.message : err))
}

async function findSchool(domain: string) {
    const candidates = domainCandidates(domain)
    const rows = await schoolDomainRepository.findByDomains(candidates)
    return pickSchool(candidates, rows)
}

export const authService = {
    async register(email: string, domain: string, password: string, username: string) {
        const school = await findSchool(domain)
        if (!school) {
            throw new HttpError(
                400,
                'Cette adresse n’appartient pas à une école reconnue. Inscris-toi avec l’adresse fournie par ton école.',
                'SCHOOL_NOT_RECOGNIZED',
            )
        }

        if (await userRepository.isEmailTaken(email)) {
            throw new HttpError(409, 'Email déjà existant')
        }

        const hash = await bcrypt.hash(password, 10)
        const { token, tokenHash } = newMailToken()
        const now = new Date()

        try {
            await prisma.$transaction(async tx => {
                const user = await userRepository.create(tx, { email, password: hash, username })
                await emailVerificationRepository.upsert(tx, user.id, tokenHash, verificationExpiry(now), now)
            })
        } catch (err) {
            if (isUniqueViolation(err)) throw new HttpError(409, 'Email déjà existant')
            throw err
        }

        sendInBackground(sendVerificationMail(email, username, token), 'confirmation')

        return { email, school: school.school_name }
    },

    async verifyEmail(token: string) {
        const verification = await emailVerificationRepository.findByTokenHash(hashToken(token))
        if (!verification) {
            throw new HttpError(400, 'Ce lien est invalide ou a déjà servi.', 'VERIFICATION_INVALID')
        }
        if (isExpired(verification.expires_at, new Date())) {
            throw new HttpError(400, 'Ce lien a expiré. Demande un nouveau mail depuis la page de connexion.', 'VERIFICATION_EXPIRED')
        }

        const { token_version, ...user } = await prisma.$transaction(async tx => {
            const verified = await userRepository.markEmailVerified(tx, verification.user_id)
            await emailVerificationRepository.delete(tx, verification.user_id)
            return verified
        })

        return { token: signToken(user.id, token_version), user }
    },

    async resendVerification(email: string) {
        const user = await userRepository.findVerificationStatus(email)
        if (!user || user.email_verified) return

        const now = new Date()
        const previous = await emailVerificationRepository.findSentAt(user.id)
        if (previous && !canResend(previous.sent_at, now)) return

        const { token, tokenHash } = newMailToken()
        await emailVerificationRepository.upsert(prisma, user.id, tokenHash, verificationExpiry(now), now)

        sendInBackground(sendVerificationMail(email, user.username, token), 'confirmation')
    },

    async login(email: string, password: string) {
        const user = await userRepository.findByEmail(email)
        if (!user || !(await bcrypt.compare(password, user.password))) {
            throw new HttpError(401, 'Identifiants incorrects')
        }
        if (!user.email_verified) {
            throw new HttpError(
                403,
                'Confirme ton adresse e-mail avec le lien reçu par mail avant de te connecter.',
                'EMAIL_NOT_VERIFIED',
            )
        }

        const deletionCancelled = user.deletion_requested_at !== null
        if (deletionCancelled) await userRepository.cancelDeletion(user.id)

        const publicUser: PublicUser = { id: user.id, username: user.username, email: user.email, role: user.role, coins: user.coins }
        return { token: signToken(user.id, user.token_version), user: publicUser, deletionCancelled }
    },

    async forgotPassword(email: string) {
        const user = await userRepository.findVerificationStatus(email)
        if (!user || !user.email_verified) return

        const now = new Date()
        const previous = await passwordResetRepository.findSentAt(user.id)
        if (previous && !canRequestReset(previous.sent_at, now)) return

        const { token, tokenHash } = newMailToken()
        await passwordResetRepository.upsert(prisma, user.id, tokenHash, resetExpiry(now), now)

        sendInBackground(sendPasswordResetMail(email, user.username, token), 'réinitialisation')
    },

    async resetPassword(token: string, newPassword: string) {
        const reset = await passwordResetRepository.findByTokenHash(hashToken(token))
        if (!reset) {
            throw new HttpError(400, 'Ce lien est invalide ou a déjà servi.', 'RESET_INVALID')
        }
        if (isExpired(reset.expires_at, new Date())) {
            throw new HttpError(400, 'Ce lien a expiré. Refais une demande depuis la page de connexion.', 'RESET_EXPIRED')
        }

        const hash = await bcrypt.hash(newPassword, 10)
        await prisma.$transaction(async tx => {
            await userRepository.resetPassword(tx, reset.user_id, hash)
            await passwordResetRepository.delete(tx, reset.user_id)
        })
    },

    async getProfile(userId: number) {
        const user = await userRepository.findPublicById(userId)
        if (!user) throw new HttpError(401, 'Veuillez vous reconnecter')
        return user
    },
}
