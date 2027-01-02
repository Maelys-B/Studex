export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary'

export type CardKind = 'collection' | 'battle' | 'student'

export type CardStatus = 'pending' | 'approved' | 'rejected'

export type AttackKind = 'attack' | 'defense'

export type Attack = {
    name: string,
    kind: AttackKind,
    cost: number,
    damage: number,
    description: string | null
}

export type Avatar = {
    pose: number,
    skin: string,
    hair: number,
    eyes: number,
    mouth: number,
    outfit: number
}

export type Card = {
    readonly id: number,
    name: string,
    position_collection: number,
    subtitle?: string | null,
    description?: string | null,
    image?: string | null,
    hp?: number | null,
    attacks?: Attack[],
    color?: string | null,
    avatar?: Avatar | null,
    rarity: Rarity,
    type: CardKind,
}
