import type { BoosterContent, BoosterStatus } from '@shared/booster'
import type { Card, CardStatus } from '@shared/card'
import type { Talent } from '@shared/talent'

export type { BoosterContent, BoosterStatus } from '@shared/booster'
export type { Attack, Avatar, Card, CardKind, CardStatus, Rarity } from '@shared/card'
export type { Talent } from '@shared/talent'

export type MyCard = Card & {
    status: CardStatus
    talent: Talent | null
}

export type OwnedCard = Card & {
    quantity: number
    obtained_at: string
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
}

export type FriendRequest = {
    id: number
    userId: number
    username: string
}
