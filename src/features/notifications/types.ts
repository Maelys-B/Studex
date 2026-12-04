import type { Rarity } from '../boosters/types'

export type NotificationType = 'rarity_unlocked'

export type AppNotification = {
    id: number,
    type: NotificationType,
    rarity: Rarity | null,
    is_read: boolean,
    created_at: string,
    actor: { id: number, username: string } | null,
    card: { id: number, name: string } | null
}

export type NotificationList = { unread: number, items: AppNotification[] }
