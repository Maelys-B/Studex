export type BotLevel = {
    id: string,
    name: string,
    label: string,
    mmr: number,
}

export const BOT_LEVELS: BotLevel[] = [
    { id: 'random', name: 'Bot Novice', label: 'Découverte', mmr: 800 },
    { id: 'apprenti', name: 'Bot Apprenti', label: 'Facile', mmr: 1000 },
    { id: 'stratege', name: 'Bot Stratège', label: 'Normal', mmr: 1200 },
    { id: 'veteran', name: 'Bot Vétéran', label: 'Difficile', mmr: 1400 },
]

export function botLevel(id: string): BotLevel | null {
    return BOT_LEVELS.find(level => level.id === id) ?? null
}

export function closestBotLevel(mmr: number): BotLevel {
    return BOT_LEVELS.reduce((closest, level) =>
        Math.abs(level.mmr - mmr) < Math.abs(closest.mmr - mmr) ? level : closest
    )
}
