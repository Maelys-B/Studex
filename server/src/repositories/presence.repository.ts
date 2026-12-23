import { redis } from '../lib/redis.js'

const KEY = 'presence:online'

export const presenceRepository = {
    add(userId: number) {
        return redis.sAdd(KEY, String(userId))
    },
    remove(userId: number) {
        return redis.sRem(KEY, String(userId))
    },
    async areOnline(userIds: number[]): Promise<boolean[]> {
        const answers = await redis.smIsMember(KEY, userIds.map(String))
        return answers.map(answer => answer === 1)
    },
    clear() {
        return redis.del(KEY)
    },
}
