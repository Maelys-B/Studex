import { redis } from '../lib/redis.js'

const strikesKey = (userId: number) => `abuse:strikes:${userId}`
const blockKey = (userId: number) => `abuse:block:${userId}`

export const abuseStateRepository = {
    async addStrike(userId: number, ttlSeconds: number): Promise<number> {
        const key = strikesKey(userId)
        const [count] = await redis.multi().incr(key).expire(key, ttlSeconds, 'NX').exec()
        return Number(count)
    },
    block(userId: number, ms: number) {
        return redis.set(blockKey(userId), '1', { expiration: { type: 'PX', value: ms } })
    },
    async blockedFor(userId: number): Promise<number> {
        const ttl = await redis.pTTL(blockKey(userId))
        return ttl > 0 ? ttl : 0
    },
}
