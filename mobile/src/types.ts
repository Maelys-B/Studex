export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'

export type CardKind = 'collection' | 'battle' | 'student'

export type OwnedCard = {
    id: number
    name: string
    type: CardKind
    rarity: Rarity
    quantity: number
}
