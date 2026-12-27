import { useBattleApi } from '../hooks/battleContext'

type ChallengeButtonProps = {
    friendId: number,
    username: string
}

export function ChallengeButton({ friendId, username }: ChallengeButtonProps) {
    const { inviteFriend, cancelInvite, sentInvite, queueing, match, battle, status } = useBattleApi()

    if (sentInvite?.friendId === friendId) {
        return (
            <button
                type="button"
                className="holo-btn holo-btn--ghost"
                onClick={() => cancelInvite(sentInvite.inviteId)}
            >
                Annuler le défi
            </button>
        )
    }

    const engaged = sentInvite !== null || queueing || match !== null || battle !== null

    return (
        <button
            type="button"
            className="holo-btn holo-btn--accept"
            disabled={status !== 'open' || engaged}
            aria-label={`Défier ${username}`}
            onClick={() => inviteFriend(friendId)}
        >
            Défier
        </button>
    )
}
