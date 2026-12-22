import { randomBytes } from 'node:crypto'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { HttpError } from '../errors/HttpError.js'
import { isUniqueViolation, prisma } from '../lib/prisma.js'
import { emailVerificationRepository } from '../repositories/emailVerification.repository.js'
import { schoolDomainRepository } from '../repositories/schoolDomain.repository.js'
import { userRepository } from '../repositories/user.repository.js'
import type { PublicUser } from '../types.js'
import { canResend, domainCandidates, hashToken, isExpired, verificationExpiry } from './emailVerificationLogic.js'
import { sendVerificationMail } from './verificationMail.js'

const JWT_SECRET = process.env.JWT_SECRET
if (!JWT_SECRET) {
    throw new Error('JWT_SECRET missing from .env')
}

function signToken(userId: number) {
    return jwt.sign({ userId }, JWT_SECRET!, { expiresIn: '24h' })
}

function newVerificationToken() {
    const token = randomBytes(32).toString('base64url')
    return { token, tokenHash: hashToken(token) }
}

function mailInBackground(email: string, username: string, token: string) {
    sendVerificationMail(email, username, token)
        .catch(err => console.error('Envoi du mail de confirmation échoué :', err instanceof Error ? err.message : err))
}

async function findSchool(domain: string) {
    const candidates = domainCandidates(domain)
    const schools = await schoolDomainRepository.findByDomains(candidates)
    for (const candidate of candidates) {
        const school = schools.find(s => s.domain === candidate)
        if (school) return school
    }
    return null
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
        const { token, tokenHash } = newVerificationToken()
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

        mailInBackground(email, username, token)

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

        const user = await prisma.$transaction(async tx => {
            const verified = await userRepository.markEmailVerified(tx, verification.user_id)
            await emailVerificationRepository.delete(tx, verification.user_id)
            return verified
        })

        return { token: signToken(user.id), user }
    },

    async resendVerification(email: string) {
        const user = await userRepository.findVerificationStatus(email)
        if (!user || user.email_verified) return

        const now = new Date()
        const previous = await emailVerificationRepository.findSentAt(user.id)
        if (previous && !canResend(previous.sent_at, now)) return

        const { token, tokenHash } = newVerificationToken()
        await emailVerificationRepository.upsert(prisma, user.id, tokenHash, verificationExpiry(now), now)

        mailInBackground(email, user.username, token)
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

        const publicUser: PublicUser = { id: user.id, username: user.username, email: user.email, role: user.role, coins: user.coins }
        return { token: signToken(user.id), user: publicUser }
    },

    async getProfile(userId: number) {
        const user = await userRepository.findPublicById(userId)
        if (!user) throw new HttpError(401, 'Veuillez vous reconnecter')
        return user
    },
}
