import { presenceRepository } from '../../repositories/presence.repository.js'

export const presenceService = {
    async setOnline(userId: number) {
        await presenceRepository.add(userId)
    },
    async setOffline(userId: number) {
        await presenceRepository.remove(userId)
    },
    async reset() {
        await presenceRepository.clear()
    },
}
