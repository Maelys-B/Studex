import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { RARITY_LABEL } from '../../boosters/components/rarityColors'
import { fetchNotifications, markAllNotificationsRead } from '../services/notificationsApi'
import type { AppNotification } from '../types'
import '../assets/NotificationBell.css'

const REFRESH_MS = 60_000

function describe(notification: AppNotification): string {
    if (notification.type === 'card_refunded') {
        const coins = notification.coins ?? 0
        return `Une carte étudiante de ta collection a disparu, car son créateur a supprimé son compte. Tu as reçu ${coins} coin${coins > 1 ? 's' : ''}.`
    }

    const actor = notification.actor?.username ?? 'Un joueur'
    const card = notification.card?.name ?? 'ta carte'
    const rarity = notification.rarity ? RARITY_LABEL[notification.rarity].toLowerCase() : 'une nouvelle rareté'
    return `${actor} a fait évoluer ta carte ${card} en ${rarity} ! Elle peut maintenant sortir dans cette rareté.`
}

const formatDate = (date: string) =>
    new Date(date).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

export function NotificationBell() {
    const { pathname } = useLocation()
    const [items, setItems] = useState<AppNotification[]>([])
    const [unread, setUnread] = useState(0)
    const [open, setOpen] = useState(false)
    const [error, setError] = useState('')
    const rootRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const load = () => fetchNotifications()
            .then(list => {
                setItems(list.items)
                setUnread(list.unread)
            })
            .catch(() => {})

        load()
        const timer = setInterval(load, REFRESH_MS)
        return () => clearInterval(timer)
    }, [pathname])

    useEffect(() => {
        if (!open) return

        const onPointerDown = (e: PointerEvent) => {
            if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
        }
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setOpen(false)
        }
        document.addEventListener('pointerdown', onPointerDown)
        window.addEventListener('keydown', onKeyDown)
        return () => {
            document.removeEventListener('pointerdown', onPointerDown)
            window.removeEventListener('keydown', onKeyDown)
        }
    }, [open])

    const toggle = async () => {
        if (open) {
            setOpen(false)
            setItems(current => current.map(item => ({ ...item, is_read: true })))
            return
        }

        setOpen(true)
        setError('')
        try {
            const list = await fetchNotifications()
            setItems(list.items)
            if (list.unread > 0) {
                await markAllNotificationsRead()
                setUnread(0)
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur serveur')
        }
    }

    return (
        <div className="notification-bell" ref={rootRef}>
            <button
                type="button"
                className="notification-bell__button"
                onClick={toggle}
                aria-expanded={open}
                aria-label={unread > 0 ? `Notifications, ${unread} non lue${unread > 1 ? 's' : ''}` : 'Notifications'}
            >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
                </svg>
                {unread > 0 && <span className="notification-bell__count">{unread > 99 ? '99+' : unread}</span>}
            </button>

            {open && (
                <div className="notification-bell__panel" role="region" aria-label="Notifications">
                    <p className="notification-bell__title">Notifications</p>
                    {error && <p className="notification-bell__error">{error}</p>}
                    {!error && items.length === 0 && <p className="notification-bell__empty">Aucune notification.</p>}
                    <ul className="notification-bell__list">
                        {items.map(item => (
                            <li key={item.id} className={`notification-bell__item${item.is_read ? '' : ' notification-bell__item--new'}`}>
                                <p className="notification-bell__text">{describe(item)}</p>
                                <time className="notification-bell__date" dateTime={item.created_at}>{formatDate(item.created_at)}</time>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    )
}
