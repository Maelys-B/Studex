import type { Request, Response } from 'express'
import { HttpError } from '../errors/HttpError.js'
import { accountDeletionService } from '../services/account/accountDeletion.service.js'
import { profileService } from '../services/account/profile.service.js'
import { PASSWORD_REGEX, PASSWORD_RULES_MESSAGE } from '../services/auth/authValidation.js'

export const profileController = {
    async update(req: Request, res: Response) {
        const { username: rawUsername } = req.body ?? {}

        if (typeof rawUsername !== 'string' || !rawUsername.trim()) throw new HttpError(400, 'Pseudo requis')

        const username = rawUsername.trim()

        res.json({ user: await profileService.updateUsername(res.locals.userId, username) })
    },

    async changePassword(req: Request, res: Response) {
        const { oldPassword, newPassword } = req.body ?? {}

        if (!oldPassword || !newPassword) {
            throw new HttpError(400, 'Veuillez renseigner les deux mots de passes')
        }
        if (!PASSWORD_REGEX.test(newPassword)) throw new HttpError(400, PASSWORD_RULES_MESSAGE)

        await profileService.changePassword(res.locals.userId, oldPassword, newPassword)
        res.json({ message: 'Changement effectué' })
    },

    async requestDeletion(req: Request, res: Response) {
        const { password } = req.body ?? {}

        if (typeof password !== 'string' || !password) throw new HttpError(400, 'Mot de passe requis')

        res.json(await accountDeletionService.request(res.locals.userId, password))
    },
}
