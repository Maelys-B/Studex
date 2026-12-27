import type { FriendInvites } from '../battle/friendInvites.js'
import type { MatchQueue } from '../battle/matchQueue.js'
import type { PendingMatches } from '../battle/pendingMatches.js'
import type { RoomManager } from '../battle/roomManager.js'
import { BattleError } from '../errors/BattleError.js'
import { battleService } from '../services/battle.service.js'
import type { ClientMessage, ServerMessage } from '../shared/protocol.js'

type Send = (userId: number, message: ServerMessage) => void

export type HandlerOptions = {
    rooms: RoomManager,
    queue: MatchQueue,
    pending: PendingMatches,
    invites: FriendInvites,
    send: Send,
    isOnline: (userId: number) => boolean
}

export function createMessageHandler({ rooms, queue, pending, invites, send, isOnline }: HandlerOptions) {
    function engaged(userId: number): boolean {
        return rooms.isBusy(userId) || queue.has(userId) || pending.has(userId)
    }

    function fighting(userId: number): boolean {
        if (!engaged(userId)) return false
        send(userId, { type: 'ERROR', code: 'ALREADY_BUSY', message: 'Tu es déjà en combat ou dans la file' })
        return true
    }

    function busy(userId: number): boolean {
        if (fighting(userId)) return true
        if (!invites.has(userId)) return false

        send(userId, { type: 'ERROR', code: 'ALREADY_BUSY', message: 'Tu attends déjà la réponse d’un ami' })
        return true
    }

    function release(userId: number) {
        invites.dropAll(userId, name => `${name} a lancé un autre combat`)
    }

    function failed(userId: number, err: unknown) {
        if (err instanceof BattleError) {
            send(userId, { type: 'ERROR', code: err.code, message: err.message })
            return
        }
        console.error('Impossible de lancer le combat', err)
        send(userId, { type: 'ERROR', code: 'SERVER_ERROR', message: 'Erreur serveur' })
    }

    async function playBot(userId: number, botId: string) {
        if (busy(userId)) return

        try {
            const [player, bot] = await Promise.all([
                battleService.loadPlayer(userId),
                battleService.loadBot(botId),
            ])
            if (busy(userId)) return
            release(userId)
            pending.open(player.fighter, bot, false)
        } catch (err) {
            failed(userId, err)
        }
    }

    async function joinQueue(userId: number) {
        if (busy(userId)) return

        try {
            const { fighter, mmr } = await battleService.loadPlayer(userId)
            if (busy(userId)) return
            release(userId)
            queue.join(userId, mmr, fighter)
        } catch (err) {
            failed(userId, err)
        }
    }

    function away(userId: number, name: string): boolean {
        if (isOnline(userId) && !engaged(userId)) return false
        send(userId, { type: 'ERROR', code: 'FRIEND_AWAY', message: `${name} n’est pas disponible pour un combat` })
        return true
    }

    async function inviteFriend(userId: number, friendId: number) {
        if (busy(userId)) return

        try {
            const { fighter, friend } = await battleService.loadInvite(userId, friendId)
            if (busy(userId)) return
            if (away(friend.id, friend.username)) return

            invites.open(fighter, fighter.name, friend.id, friend.username)
        } catch (err) {
            failed(userId, err)
        }
    }

    async function acceptInvite(userId: number, inviteId: string) {
        const found = invites.find(userId, inviteId)
        if (!found || fighting(userId) || away(found.fromId, found.fromName)) return

        try {
            const { fighter } = await battleService.loadPlayer(userId)
            if (fighting(userId)) return

            const invite = invites.accept(userId, inviteId)
            if (!invite) return

            if (away(invite.fromId, invite.fromName)) {
                const message = `Le combat avec ${invite.fromName} n’a pas pu commencer`
                send(invite.fromId, { type: 'INVITE_CLOSED', inviteId, message })
                send(invite.toId, { type: 'INVITE_CLOSED', inviteId, message })
                return
            }
            pending.open(invite.fighter, fighter, false)
        } catch (err) {
            failed(userId, err)
        }
    }

    return (userId: number, message: ClientMessage) => {
        switch (message.type) {
            case 'JOIN_QUEUE':
                void joinQueue(userId)
                break
            case 'LEAVE_QUEUE':
                if (!queue.leave(userId)) send(userId, { type: 'QUEUE_LEFT' })
                break
            case 'PLAY_BOT':
                void playBot(userId, message.botId)
                break
            case 'INVITE_FRIEND':
                void inviteFriend(userId, message.friendId)
                break
            case 'CANCEL_INVITE':
                invites.cancel(userId, message.inviteId)
                break
            case 'ACCEPT_INVITE':
                void acceptInvite(userId, message.inviteId)
                break
            case 'DECLINE_INVITE':
                invites.decline(userId, message.inviteId)
                break
            case 'SET_LINEUP':
                pending.setLineup(userId, message.matchId, message.lineup)
                break
            case 'ACTION':
                rooms.play(userId, message.battleId, message.seq, message.action)
                break
            case 'FORFEIT':
                rooms.forfeit(userId, message.battleId)
                break
        }
    }
}
