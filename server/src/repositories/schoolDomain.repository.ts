import { prisma } from '../lib/prisma.js'

export const schoolDomainRepository = {
    findByDomains(domains: string[]) {
        return prisma.schoolDomain.findMany({
            where: { domain: { in: domains } },
            select: { domain: true, school_name: true, blocked: true },
        })
    },
}
