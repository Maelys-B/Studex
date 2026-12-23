import 'dotenv/config'
import { createClient } from 'redis'

const REDIS_URL = process.env.REDIS_URL
if (!REDIS_URL) {
    throw new Error('REDIS_URL missing')
}

export const redis = createClient({ url: REDIS_URL })

redis.on('error', err => console.error('Redis', err))
