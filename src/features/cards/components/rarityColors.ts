import type { Rarity } from '../types'

export const RARITY_COLORS: Record<Rarity, string> = {
    common: '#c9ccd1',
    uncommon: '#7fc79a',
    rare: '#6ea8e8',
    epic: '#a77be0',
    legendary: '#f0a640'
}

export const RARITY_LABEL: Record<Rarity, string> = {
    common: 'Commune',
    uncommon: 'Peu commune',
    rare: 'Rare',
    epic: 'Épique',
    legendary: 'Légendaire'
}
