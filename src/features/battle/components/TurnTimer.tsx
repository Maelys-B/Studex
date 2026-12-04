import { useEffect, useState } from 'react'

type TurnTimerProps = {
    timeLeftMs: number,
    totalMs: number
}

export function TurnTimer({ timeLeftMs, totalMs }: TurnTimerProps) {
    const [elapsed, setElapsed] = useState(0)

    useEffect(() => {
        const start = performance.now()
        const id = window.setInterval(() => setElapsed(performance.now() - start), 250)
        return () => clearInterval(id)
    }, [])

    const remaining = Math.max(0, timeLeftMs - elapsed)
    const seconds = Math.ceil(remaining / 1000)

    return (
        <div className={`timer${seconds <= 10 ? ' timer--urgent' : ''}`} role="timer" aria-label={`${seconds} secondes restantes`}>
            <span className="timer__bar" style={{ width: `${(remaining / totalMs) * 100}%` }} />
            <span className="timer__text">{seconds} s</span>
        </div>
    )
}