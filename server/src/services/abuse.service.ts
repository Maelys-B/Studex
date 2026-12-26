import { abuseReportRepository } from '../repositories/abuseReport.repository.js'
import { abuseStateRepository } from '../repositories/abuseState.repository.js'
import { STRIKE_WINDOW_SECONDS, blockDurationMs, msUntilMidnight, shouldReportToModeration } from './abusePenaltyLogic.js'

export const abuseService = {
    async recordFlood(userId: number): Promise<number> {
        const now = new Date()
        const strike = await abuseStateRepository.addStrike(userId, STRIKE_WINDOW_SECONDS)
        await abuseStateRepository.block(userId, blockDurationMs(strike, now))
        if (shouldReportToModeration(strike) && await abuseStateRepository.markReported(userId, msUntilMidnight(now))) {
            await abuseReportRepository.create(userId, 'websocket_flood')
        }
        return strike
    },

    remainingBlock(userId: number): Promise<number> {
        return abuseStateRepository.blockedFor(userId)
    },
}
