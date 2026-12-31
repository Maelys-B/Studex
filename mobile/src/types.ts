export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'

export type CardKind = 'collection' | 'battle' | 'student'

export type Avatar = {
    pose: number
    skin: string
    hair: number
    eyes: number
    mouth: number
    outfit: number
}

export type Card = {
    id: number
    name: string
    position_collection: number
    subtitle: string | null
    image: string | null
    hp: number | null
    color: string | null
    avatar: Avatar | null
    type: CardKind
    rarity: Rarity
}

export type OwnedCard = Card & {
    quantity: number
}
