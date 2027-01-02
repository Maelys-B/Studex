import type { CardKind, OwnedCard, Rarity } from '@/types'

export type SortOrder = 'recent' | 'oldest' | 'rarity' | 'quantity'

export type CollectionFilters = {
    search: string
    type: CardKind | 'all'
    rarity: Rarity | 'all'
    sort: SortOrder
}

export const DEFAULT_FILTERS: CollectionFilters = {
    search: '',
    type: 'all',
    rarity: 'all',
    sort: 'recent',
}

export const RARITY_ORDER: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary']

function normalize(text: string) {
    return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
}

function compareCards(a: OwnedCard, b: OwnedCard, sort: SortOrder) {
    if (sort === 'recent') return b.obtained_at.localeCompare(a.obtained_at)
    if (sort === 'oldest') return a.obtained_at.localeCompare(b.obtained_at)
    if (sort === 'quantity') return b.quantity - a.quantity
    return RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity)
}

export function filterCards(cards: OwnedCard[], { search, type, rarity, sort }: CollectionFilters) {
    const query = normalize(search)

    return cards
        .filter(card => type === 'all' || card.type === type)
        .filter(card => rarity === 'all' || card.rarity === rarity)
        .filter(card => normalize(card.name).includes(query))
        .sort((a, b) => compareCards(a, b, sort))
}
