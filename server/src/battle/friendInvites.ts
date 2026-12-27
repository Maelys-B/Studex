import { randomUUID } from 'node:crypto'
import { INVITE_MS, type ServerMessage } from '../shared/protocol.js'
import type { Fighter } from './setup.js'

export type InviteOptions = {
    send: (userId: number, message: ServerMessage) => void,
    inviteMs?: number
}

export type Invite = {
    id: string,
    fighter: Fighter,
    fromId: number,
    fromName: string,
    toId: number,
    toName: string
}

type Stored = Invite & { timer: NodeJS.Timeout }

export class FriendInvites {
    private invites = new Map<string, Stored>()
    private sent = new Map<number, string>()
    private received = new Map<number, Set<string>>()
    private options: InviteOptions

    constructor(options: InviteOptions) {
        this.options = options
    }

    has(userId: number): boolean {
        return this.sent.has(userId)
    }

    open(fighter: Fighter, fromName: string, toId: number, toName: string): string {
        const id = randomUUID()
        const inviteMs = this.options.inviteMs ?? INVITE_MS

        const invite: Stored = {
            id,
            fighter,
            fromId: fighter.userId,
            fromName,
            toId,
            toName,
            timer: setTimeout(() => this.expire(id), inviteMs)
        }

        this.invites.set(id, invite)
        this.sent.set(invite.fromId, id)
        this.inbox(toId).add(id)

        this.options.send(invite.fromId, {
            type: 'INVITE_SENT',
            inviteId: id,
            friendId: toId,
            friendName: toName,
            timeLeftMs: inviteMs
        })
        this.options.send(toId, {
            type: 'INVITE_RECEIVED',
            inviteId: id,
            fromId: invite.fromId,
            fromName,
            timeLeftMs: inviteMs
        })
        return id
    }

    find(userId: number, inviteId: string): Invite | null {
        const invite = this.invites.get(inviteId)
        if (invite && invite.toId === userId) return invite

        this.options.send(userId, { type: 'ERROR', code: 'UNKNOWN_INVITE', message: 'Invitation introuvable' })
        return null
    }

    accept(userId: number, inviteId: string): Invite | null {
        const invite = this.find(userId, inviteId)
        if (!invite) return null

        this.close(inviteId)
        this.dropAll(invite.fromId)
        this.dropAll(userId)
        return invite
    }

    decline(userId: number, inviteId: string) {
        const invite = this.find(userId, inviteId)
        if (!invite) return

        this.close(inviteId)
        this.tell(invite.fromId, inviteId, `${invite.toName} a refusé ton invitation`)
        this.tell(invite.toId, inviteId, 'Invitation refusée')
    }

    cancel(userId: number, inviteId: string) {
        const invite = this.invites.get(inviteId)
        if (!invite || invite.fromId !== userId) {
            this.options.send(userId, { type: 'ERROR', code: 'UNKNOWN_INVITE', message: 'Invitation introuvable' })
            return
        }

        this.close(inviteId)
        this.tell(invite.fromId, inviteId, 'Invitation annulée')
        this.tell(invite.toId, inviteId, `${invite.fromName} a annulé son invitation`)
    }

    dropAll(userId: number, reason?: (name: string) => string) {
        const ids = [this.sent.get(userId), ...(this.received.get(userId) ?? [])]

        for (const id of ids) {
            const invite = id === undefined ? undefined : this.invites.get(id)
            if (!invite) continue

            const mine = invite.fromId === userId
            const name = mine ? invite.fromName : invite.toName
            const other = mine ? invite.toId : invite.fromId

            this.close(invite.id)
            this.tell(userId, invite.id, 'Invitation annulée')
            this.tell(other, invite.id, reason ? reason(name) : `${name} n’est plus disponible`)
        }
    }

    private inbox(userId: number): Set<string> {
        const existing = this.received.get(userId)
        if (existing) return existing

        const created = new Set<string>()
        this.received.set(userId, created)
        return created
    }

    private tell(userId: number, inviteId: string, message: string) {
        this.options.send(userId, { type: 'INVITE_CLOSED', inviteId, message })
    }

    private expire(inviteId: string) {
        const invite = this.invites.get(inviteId)
        if (!invite) return

        this.close(inviteId)
        this.tell(invite.fromId, inviteId, `${invite.toName} n’a pas répondu à ton invitation`)
        this.tell(invite.toId, inviteId, `L’invitation de ${invite.fromName} a expiré`)
    }

    private close(inviteId: string) {
        const invite = this.invites.get(inviteId)
        if (!invite) return

        clearTimeout(invite.timer)
        this.invites.delete(inviteId)
        if (this.sent.get(invite.fromId) === inviteId) this.sent.delete(invite.fromId)

        const inbox = this.received.get(invite.toId)
        inbox?.delete(inviteId)
        if (inbox?.size === 0) this.received.delete(invite.toId)
    }
}
