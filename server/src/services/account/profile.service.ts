import bcrypt from 'bcryptjs'
import { HttpError } from '../../errors/HttpError.js'
import { userRepository } from '../../repositories/user.repository.js'

export const profileService = {
    updateUsername(userId: number, username: string) {
        return userRepository.updateUsername(userId, username)
    },

    async changePassword(userId: number, oldPassword: string, newPassword: string) {
        const user = await userRepository.findPassword(userId)
        if (!user || !(await bcrypt.compare(oldPassword, user.password))) {
            throw new HttpError(401, 'Identifiants incorrects')
        }

        await userRepository.updatePassword(userId, await bcrypt.hash(newPassword, 10))
    },
}
