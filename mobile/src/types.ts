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

export type Attack = {
    name: string
    kind: 'attack' | 'defense'
    cost: number
    damage: number
    description: string | null
}

export type Card = {
    id: number
    name: string
    position_collection: number
    subtitle: string | null
    description: string | null
    image: string | null
    hp: number | null
    attacks?: Attack[]
    color: string | null
    avatar: Avatar | null
    type: CardKind
    rarity: Rarity
}

export type CardStatus = 'pending' | 'approved' | 'rejected'

export type Talent = 'striker' | 'guardian' | 'energizer'

export type MyCard = Card & {
    status: CardStatus
    talent: Talent | null
}

export type OwnedCard = Card & {
    quantity: number
    obtained_at: string
}

export type BoosterStatus = {
    stored: number
    max: number
    serverNow: number
    nextAt: number | null
}

export type BoosterContent = {
    collection: [Card, Card, Card]
    battle: Card
    student: Card
}

export type OpenedBooster = BoosterStatus & {
    content: BoosterContent
}

export type Relation = 'none' | 'sent' | 'received' | 'friends'

export type PlayerResult = {
    id: number
    username: string
    relation: Relation
}

export type Friend = {
    id: number
    username: string
    online: boolean
}

export type FriendRequest = {
    id: number
    userId: number
    username: string
}
