import type { Request, Response } from 'express'
import { HttpError } from '../errors/HttpError.js'
import { authService } from '../services/auth/auth.service.js'
import { normalizeEmail, PASSWORD_REGEX, PASSWORD_RULES_MESSAGE } from '../services/auth/authValidation.js'
import { containsForbiddenWord } from '../services/moderation/wordFilter.js'
import { emailDomain } from '../services/auth/emailVerificationLogic.js'

export const authController = {
    async register(req: Request, res: Response) {
        const { email: rawEmail, password, username: rawUsername } = req.body ?? {}

        if (!rawEmail) throw new HttpError(400, 'Email requis')
        if (!password) throw new HttpError(400, 'Mot de passe requis')
        if (!rawUsername) throw new HttpError(400, 'Pseudo requis')

        const email = normalizeEmail(rawEmail)
        const username = rawUsername.trim()
        const domain = emailDomain(email)

        if (!domain) throw new HttpError(400, 'Adresse e-mail invalide')
        if (!username) throw new HttpError(400, 'Pseudo requis')
        if (containsForbiddenWord(username)) throw new HttpError(400, 'Ce pseudo contient un mot interdit')
        if (!PASSWORD_REGEX.test(password)) throw new HttpError(400, PASSWORD_RULES_MESSAGE)

        res.status(201).json(await authService.register(email, domain, password, username))
    },

    async verifyEmail(req: Request, res: Response) {
        const { token } = req.body ?? {}

        if (typeof token !== 'string' || !token) throw new HttpError(400, 'Lien de confirmation manquant')

        res.json(await authService.verifyEmail(token))
    },

    async resendVerification(req: Request, res: Response) {
        const { email: rawEmail } = req.body ?? {}

        if (typeof rawEmail !== 'string' || !rawEmail.trim()) throw new HttpError(400, 'Email requis')

        await authService.resendVerification(normalizeEmail(rawEmail))
        res.json({
            message: 'Nouveau lien demandé. Attends une minute entre deux envois.',
        })
    },

    async forgotPassword(req: Request, res: Response) {
        const { email: rawEmail } = req.body ?? {}

        if (typeof rawEmail !== 'string' || !rawEmail.trim()) throw new HttpError(400, 'Email requis')

        await authService.forgotPassword(normalizeEmail(rawEmail))
        res.json({
            message: 'Demande reçue. Si cette adresse correspond à un compte, un lien pour changer ton mot de passe vient de partir.',
        })
    },

    async resetPassword(req: Request, res: Response) {
        const { token, newPassword } = req.body ?? {}

        if (typeof token !== 'string' || !token) throw new HttpError(400, 'Lien de réinitialisation manquant')
        if (typeof newPassword !== 'string' || !PASSWORD_REGEX.test(newPassword)) {
            throw new HttpError(400, PASSWORD_RULES_MESSAGE)
        }

        await authService.resetPassword(token, newPassword)
        res.json({ message: 'Mot de passe changé. Tu peux te connecter avec le nouveau.' })
    },

    async login(req: Request, res: Response) {
        const { email: rawEmail, password } = req.body ?? {}

        if (!rawEmail || !password) throw new HttpError(400, 'Email et mot de passe requis')

        res.json(await authService.login(normalizeEmail(rawEmail), password))
    },

    async profile(_req: Request, res: Response) {
        res.json({ user: await authService.getProfile(res.locals.userId) })
    },
}
