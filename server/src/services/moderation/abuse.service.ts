import { abuseReportRepository } from '../../repositories/abuseReport.repository.js'
import { abuseStateRepository } from '../../repositories/abuseState.repository.js'
import { STRIKE_WINDOW_SECONDS, blockDurationMs, msUntilMidnight, shouldReportToModeration } from './abusePenaltyLogic.js'

export const abuseService = {
    async recordFlood(userId: number): Promise<{ strike: number, blockMs: number }> {
        const now = new Date()
        const strike = await abuseStateRepository.addStrike(userId, STRIKE_WINDOW_SECONDS)
        const blockMs = blockDurationMs(strike, now)
        await abuseStateRepository.block(userId, blockMs)
        if (shouldReportToModeration(strike) && await abuseStateRepository.markReported(userId, msUntilMidnight(now))) {
            await abuseReportRepository.create(userId, 'websocket_flood')
        }
        return { strike, blockMs }
    },

    remainingBlock(userId: number): Promise<number> {
        return abuseStateRepository.blockedFor(userId)
    },
}
