import type { Rarity } from '@shared/type'

export const RARITY_LABELS: Record<Rarity, string> = {
  common: 'Commune',
  uncommon: 'Peu commune',
  rare: 'Rare',
  epic: 'Épique',
  legendary: 'Légendaire',
}

export function percent(value: number): string {
  return `${(value * 100).toFixed(1)} %`
}

export function margin(games: number): number {
  return 1.96 * Math.sqrt(0.25 / games)
}
