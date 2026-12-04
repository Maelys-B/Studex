import { prisma } from '../lib/prisma.js'
import type { Prisma } from '../generated/prisma/client.js'

export const battleRepository = {
    create(data: Prisma.BattleUncheckedCreateInput) {
        return prisma.battle.create({ data, select: { id: true } })
    },
}