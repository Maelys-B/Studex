import { readToken } from '../../lib/token.js'
import { userRepository } from '../../repositories/user.repository.js'
import { isTokenCurrent } from './passwordResetLogic.js'

export const sessionService = {
    async authenticate(token: string): Promise<number | null> {
        const payload = readToken(token)
        if (!payload) return null

        const user = await userRepository.findTokenVersion(payload.userId)
        if (!user || !isTokenCurrent(payload.version, user.token_version)) return null

        return payload.userId
    },
}
