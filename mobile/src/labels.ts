import type { Rarity } from '@/types'

export const RARITY_LABELS: Record<Rarity, string> = {
    common: 'Commune',
    uncommon: 'Peu commune',
    rare: 'Rare',
    epic: 'Épique',
    legendary: 'Légendaire',
}

export const RARITY_LETTERS: Record<Rarity, string> = {
    common: 'C',
    uncommon: 'PC',
    rare: 'R',
    epic: 'É',
    legendary: 'L',
}
