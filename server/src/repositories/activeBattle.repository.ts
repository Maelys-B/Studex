import { redis } from '../lib/redis.js'
import type { ActiveBattle } from '../services/battle/interruptedBattleLogic.js'

const KEY = 'battles:active'

export const activeBattleRepository = {
    add(entry: ActiveBattle) {
        return redis.hSet(KEY, entry.id, JSON.stringify(entry))
    },
    remove(id: string) {
        return redis.hDel(KEY, id)
    },
    findAll() {
        return redis.hVals(KEY)
    },
    clear() {
        return redis.del(KEY)
    },
}
