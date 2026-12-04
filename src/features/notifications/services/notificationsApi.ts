import type { NotificationList } from '../types'

const authHeaders = () => ({ Authorization: `Bearer ${localStorage.getItem('token')}` })

export async function fetchNotifications(): Promise<NotificationList> {
    const response = await fetch('/api/notifications', { headers: authHeaders() })
    if (!response.ok) {
        throw new Error('Impossible de récupérer les notifications')
    }
    return response.json()
}

export async function markAllNotificationsRead(): Promise<void> {
    const response = await fetch('/api/notifications/read-all', { method: 'POST', headers: authHeaders() })
    if (!response.ok) {
        throw new Error('Impossible de marquer les notifications comme lues')
    }
}
