import { useEffect, useState } from 'react'
import { BOT_AFTER_MS } from '@shared/queue'
import '../assets/QueueWait.css'

const TICK_MS = 500

type QueueWaitProps = {
    searching: number | null,
    onCancel: () => void
}

function searchingLabel(searching: number): string {
    return searching <= 1
        ? 'Tu es le seul joueur en recherche pour l’instant.'
        : `${searching} joueurs en recherche, toi compris.`
}

export function QueueWait({ searching, onCancel }: QueueWaitProps) {
    const [waitedMs, setWaitedMs] = useState(0)

    useEffect(() => {
        const startedAt = Date.now()
        const timer = setInterval(() => setWaitedMs(Date.now() - startedAt), TICK_MS)
        return () => clearInterval(timer)
    }, [])

    const seconds = Math.floor(waitedMs / 1000)
    const beforeBot = Math.max(0, Math.ceil((BOT_AFTER_MS - waitedMs) / 1000))

    return (
        <div className="queue-wait" role="status" aria-live="polite">
            <span className="queue-wait__radar" aria-hidden="true" />
            <p className="queue-wait__title">Recherche d'un adversaire...</p>
            <p className="queue-wait__timer">{seconds} s</p>
            {searching !== null && <p className="queue-wait__hint">{searchingLabel(searching)}</p>}
            <p className="queue-wait__hint">
                {beforeBot > 0
                    ? `Si personne ne se présente, un bot de ton niveau prend le relais dans ${beforeBot} s.`
                    : 'Mise en place du combat...'}
            </p>
            <p className="queue-wait__hint">
                Tu peux ouvrir des boosters ou visiter ta collection pendant la recherche :
                on te ramène ici dès qu'un adversaire est trouvé.
            </p>
            <button type="button" className="queue-wait__cancel" onClick={onCancel}>
                Annuler la recherche
            </button>
        </div>
    )
}
