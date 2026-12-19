import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { useBattleApi } from '../hooks/battleContext'
import '../assets/QueueIndicator.css'

const TICK_MS = 1000

export function QueueIndicator() {
    const { queueing, leaveQueue } = useBattleApi()
    const navigate = useNavigate()
    const [seconds, setSeconds] = useState(0)

    useEffect(() => {
        if (!queueing) return
        const startedAt = Date.now()
        const timer = setInterval(() => setSeconds(Math.floor((Date.now() - startedAt) / 1000)), TICK_MS)
        return () => clearInterval(timer)
    }, [queueing])

    if (!queueing) return null

    const clock = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

    return (
        <p className="queue-pill" role="status" aria-live="polite">
            <button
                type="button"
                className="queue-pill__open"
                title="Recherche d'un adversaire"
                onClick={() => navigate('/battle')}
            >
                <span className="queue-pill__dot" aria-hidden="true" />
                <span className="queue-pill__text">Recherche</span>
                <span className="queue-pill__clock">{clock}</span>
            </button>
            <button type="button" className="queue-pill__cancel" onClick={leaveQueue} aria-label="Annuler la recherche">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                </svg>
            </button>
        </p>
    )
}
