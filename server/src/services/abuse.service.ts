import { abuseStateRepository } from '../repositories/abuseState.repository.js'
import { STRIKE_WINDOW_SECONDS, blockDurationMs } from './abusePenaltyLogic.js'

export const abuseService = {
    async recordFlood(userId: number): Promise<number> {
        const strike = await abuseStateRepository.addStrike(userId, STRIKE_WINDOW_SECONDS)
        await abuseStateRepository.block(userId, blockDurationMs(strike, new Date()))
        return strike
    },

    remainingBlock(userId: number): Promise<number> {
        return abuseStateRepository.blockedFor(userId)
    },
}
