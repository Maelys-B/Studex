export type { Attack, AttackKind, Avatar, Card, CardKind, CardStatus, Rarity } from './shared/card.js'
export type { BoosterContent, BoosterState, BoosterStatus } from './shared/booster.js'

export type PublicUser = {
    id: number,
    username: string,
    email: string,
    role: 'user' | 'admin',
    coins: number,
}
