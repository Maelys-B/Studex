import type { Card } from './card.js'

export type BoosterContent = {
    collection: [Card, Card, Card],
    battle: Card,
    student: Card
}

export type BoosterState = {
    stored: number,
    lastGainedAt: number,
}

export type BoosterStatus = {
    stored: number,
    max: number,
    serverNow: number,
    nextAt: number | null
}
