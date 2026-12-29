import type { SimulatorCard } from '@shared/simulator'
import type { Rarity } from '@shared/type'

export type CardFilter = {
  search: string,
  rarity: Rarity | 'all',
  defense: 'all' | 'with' | 'without',
  cost: 'all' | '1' | '2' | '3',
  outsideGrid: boolean
}

export const NO_FILTER: CardFilter = {
  search: '',
  rarity: 'all',
  defense: 'all',
  cost: 'all',
  outsideGrid: false,
}

function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
}

export function filterCards(cards: SimulatorCard[], filter: CardFilter): SimulatorCard[] {
  const search = normalize(filter.search.trim())

  return cards.filter(card => {
    const texts = [card.name, ...card.abilities.map(ability => ability.name)]
    const hasDefense = card.abilities.some(ability => ability.kind === 'defense')

    return (search === '' || texts.some(text => normalize(text).includes(search)))
      && (filter.rarity === 'all' || card.rarity === filter.rarity)
      && (filter.defense === 'all' || hasDefense === (filter.defense === 'with'))
      && (filter.cost === 'all' || card.abilities.some(ability => ability.cost === Number(filter.cost)))
      && (!filter.outsideGrid || card.violations.length > 0)
  })
}
