import { useEffect, useState } from 'react'
import { formatCountdown } from '@shared/countdown'
import '../assets/BlockedNotice.css'

const TICK_MS = 250

type BlockedNoticeProps = {
    blockedUntil: number | null
}

export function BlockedNotice({ blockedUntil }: BlockedNoticeProps) {
    const [now, setNow] = useState(() => Date.now())

    useEffect(() => {
        if (blockedUntil === null) return
        const timer = setInterval(() => {
            const current = Date.now()
            setNow(current)
            if (current >= blockedUntil) clearInterval(timer)
        }, TICK_MS)
        return () => clearInterval(timer)
    }, [blockedUntil])

    if (blockedUntil === null || blockedUntil <= now) return null

    return (
        <div className="blocked-notice">
            <div className="blocked-notice__box" role="status" aria-live="off">
                <h2 className="blocked-notice__title">Combat bloqué</h2>
                <p className="blocked-notice__text">Trop de messages envoyés. Tu pourras relancer un combat dans :</p>
                <p className="blocked-notice__time">{formatCountdown(blockedUntil - now)}</p>
            </div>
        </div>
    )
}
