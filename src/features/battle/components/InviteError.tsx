import type { ErrorCode } from '@shared/protocol'
import { useBattleApi } from '../hooks/battleContext'

const INVITE_CODES: ErrorCode[] = ['NOT_FRIENDS', 'FRIEND_AWAY', 'UNKNOWN_INVITE', 'ALREADY_BUSY', 'NOT_READY']

export function InviteError() {
    const { error } = useBattleApi()
    if (!error || !INVITE_CODES.includes(error.code)) return null

    return <p className="page-error" role="alert">{error.message}</p>
}
