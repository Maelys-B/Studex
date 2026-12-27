import { useBattleApi } from '../hooks/battleContext'
import '../assets/QueueIndicator.css'

export function InvitePill() {
    const { sentInvite, cancelInvite } = useBattleApi()
    if (!sentInvite) return null

    return (
        <p className="queue-pill" role="status" aria-live="polite">
            <span className="queue-pill__open" title={`En attente de la réponse de ${sentInvite.friendName}`}>
                <span className="queue-pill__dot" aria-hidden="true" />
                <span className="queue-pill__text">Défi · {sentInvite.friendName}</span>
            </span>
            <button
                type="button"
                className="queue-pill__cancel"
                onClick={() => cancelInvite(sentInvite.inviteId)}
                aria-label="Annuler l'invitation"
            >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                </svg>
            </button>
        </p>
    )
}
