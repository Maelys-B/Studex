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
    const clock = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

    return (
        <div className={`timer${seconds <= 10 ? ' timer--urgent' : ''}`} role="timer" aria-label={`${seconds} secondes restantes`}>
            <span className="timer__bar" style={{ transform: `scaleX(${remaining / totalMs})` }} />
            <span className="timer__text">{clock}</span>
        </div>
    )
}
