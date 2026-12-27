import { useEffect } from 'react'
import { useBattleApi } from '../hooks/battleContext'
import '../assets/InviteInbox.css'

const NOTICE_MS = 8000

export function InviteInbox() {
    const { invites, inviteNotice, acceptInvite, declineInvite, dismissInviteNotice, status } = useBattleApi()

    useEffect(() => {
        if (!inviteNotice) return
        const timer = setTimeout(dismissInviteNotice, NOTICE_MS)
        return () => clearTimeout(timer)
    }, [inviteNotice, dismissInviteNotice])

    if (invites.length === 0 && !inviteNotice) return null

    return (
        <aside className="invite-inbox" aria-label="Invitations en combat">
            {inviteNotice && (
                <p className="invite-inbox__notice" role="status">
                    <span>{inviteNotice}</span>
                    <button type="button" onClick={dismissInviteNotice} aria-label="Fermer">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M6 6l12 12M18 6L6 18" />
                        </svg>
                    </button>
                </p>
            )}

            {invites.map(invite => (
                <article className="invite-card" key={invite.inviteId}>
                    <p className="invite-card__title">
                        <span className="invite-card__swords" aria-hidden="true">⚔</span>
                        <strong>{invite.fromName}</strong> te défie en combat
                    </p>
                    <p className="invite-card__hint">Combat amical : il ne compte pas au classement.</p>
                    <div className="invite-card__actions">
                        <button
                            type="button"
                            className="invite-card__accept"
                            disabled={status !== 'open'}
                            onClick={() => acceptInvite(invite.inviteId)}
                        >
                            Accepter
                        </button>
                        <button
                            type="button"
                            className="invite-card__decline"
                            disabled={status !== 'open'}
                            onClick={() => declineInvite(invite.inviteId)}
                        >
                            Refuser
                        </button>
                    </div>
                </article>
            ))}
        </aside>
    )
}
