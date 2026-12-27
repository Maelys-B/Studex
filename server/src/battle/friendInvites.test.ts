import assert from 'node:assert/strict'
import { test, type TestContext } from 'node:test'
import { INVITE_MS, type ServerMessage } from '../shared/protocol.js'
import type { BattleCard } from '../shared/type.js'
import { FriendInvites } from './friendInvites.js'
import type { Fighter } from './setup.js'

function card(id: number): BattleCard {
    return {
        id, name: `Carte ${id}`, image: null, rarity: 'common', maxHp: 80, hp: 80,
        abilities: [
            { name: 'Coup', kind: 'attack', cost: 1, value: 30 },
            { name: 'Garde', kind: 'defense', cost: 1, value: 20 }
        ]
    }
}

const deck = () => [1, 2, 3, 4, 5].map(card)

const name = (userId: number) => `Joueur ${userId}`

const human = (userId: number): Fighter =>
    ({ kind: 'human', card: null, userId, name: name(userId), talent: 'guardian', deck: deck() })

function start() {
    const inbox = new Map<number, ServerMessage[]>()

    const invites = new FriendInvites({
        send: (userId, message) => inbox.set(userId, [...(inbox.get(userId) ?? []), message])
    })

    const messages = (userId: number) => inbox.get(userId) ?? []
    const types = (userId: number) => messages(userId).map(message => message.type)
    const errors = (userId: number) => messages(userId).flatMap(m => (m.type === 'ERROR' ? [m.code] : []))
    const closings = (userId: number) => messages(userId).flatMap(m => (m.type === 'INVITE_CLOSED' ? [m.message] : []))
    const inviteId = (userId: number) => {
        const sent = messages(userId).find(m => m.type === 'INVITE_SENT')
        return sent?.type === 'INVITE_SENT' ? sent.inviteId : ''
    }

    const invite = (fromId: number, toId: number) => invites.open(human(fromId), name(fromId), toId, name(toId))

    return { invites, messages, types, errors, closings, inviteId, invite }
}

function withTimers(t: TestContext) {
    t.mock.timers.enable({ apis: ['setTimeout'] })
}

test('prévient les deux joueurs qu’une invitation est ouverte', t => {
    withTimers(t)
    const { invites, messages, inviteId } = start()
    invites.open(human(1), name(1), 2, name(2))

    const sent = messages(1)[0]
    assert.equal(sent.type, 'INVITE_SENT')
    assert.equal(sent.type === 'INVITE_SENT' && sent.friendId, 2)
    assert.equal(sent.type === 'INVITE_SENT' && sent.friendName, 'Joueur 2')
    assert.equal(sent.type === 'INVITE_SENT' && sent.timeLeftMs, INVITE_MS)

    const received = messages(2)[0]
    assert.equal(received.type, 'INVITE_RECEIVED')
    assert.equal(received.type === 'INVITE_RECEIVED' && received.fromId, 1)
    assert.equal(received.type === 'INVITE_RECEIVED' && received.inviteId, inviteId(1))
    assert.equal(invites.has(1), true)
    assert.equal(invites.has(2), false)
})

test('l’invité accepte et récupère le combattant de l’hôte', t => {
    withTimers(t)
    const { invites, invite, inviteId } = start()
    invite(1, 2)

    const accepted = invites.accept(2, inviteId(1))
    assert.equal(accepted?.fromId, 1)
    assert.equal(accepted?.toId, 2)
    assert.equal(accepted?.fighter.userId, 1)
    assert.equal(invites.has(1), false)
})

test('une invitation acceptée ne peut pas l’être deux fois', t => {
    withTimers(t)
    const { invites, invite, inviteId, errors } = start()
    invite(1, 2)
    const id = inviteId(1)

    assert.notEqual(invites.accept(2, id), null)
    assert.equal(invites.accept(2, id), null)
    assert.deepEqual(errors(2), ['UNKNOWN_INVITE'])
})

test('seul le destinataire peut accepter ou refuser', t => {
    withTimers(t)
    const { invites, invite, inviteId, errors } = start()
    invite(1, 2)
    const id = inviteId(1)

    assert.equal(invites.accept(1, id), null)
    invites.decline(3, id)
    assert.deepEqual(errors(1), ['UNKNOWN_INVITE'])
    assert.deepEqual(errors(3), ['UNKNOWN_INVITE'])
    assert.equal(invites.has(1), true)
})

test('un refus ferme l’invitation des deux côtés', t => {
    withTimers(t)
    const { invites, invite, inviteId, types, closings } = start()
    invite(1, 2)

    invites.decline(2, inviteId(1))
    assert.deepEqual(types(1), ['INVITE_SENT', 'INVITE_CLOSED'])
    assert.deepEqual(closings(1), ['Joueur 2 a refusé ton invitation'])
    assert.deepEqual(types(2), ['INVITE_RECEIVED', 'INVITE_CLOSED'])
    assert.equal(invites.has(1), false)
})

test('l’hôte peut annuler son invitation, pas celle d’un autre', t => {
    withTimers(t)
    const { invites, invite, inviteId, types, errors } = start()
    invite(1, 2)
    const id = inviteId(1)

    invites.cancel(2, id)
    assert.deepEqual(errors(2), ['UNKNOWN_INVITE'])
    assert.equal(invites.has(1), true)

    invites.cancel(1, id)
    assert.deepEqual(types(1).slice(-1), ['INVITE_CLOSED'])
    assert.deepEqual(types(2).slice(-1), ['INVITE_CLOSED'])
    assert.equal(invites.has(1), false)
})

test('une invitation sans réponse expire', t => {
    withTimers(t)
    const { invites, invite, inviteId, types, closings } = start()
    invite(1, 2)

    t.mock.timers.tick(INVITE_MS - 1)
    assert.deepEqual(types(2), ['INVITE_RECEIVED'])

    t.mock.timers.tick(1)
    assert.deepEqual(closings(1), ['Joueur 2 n’a pas répondu à ton invitation'])
    assert.deepEqual(closings(2), ['L’invitation de Joueur 1 a expiré'])
    assert.equal(invites.has(1), false)
    assert.equal(invites.accept(2, inviteId(1)), null)
})

test('un joueur reçoit plusieurs invitations et en accepte une seule', t => {
    withTimers(t)
    const { invites, invite, inviteId, closings } = start()
    invite(1, 3)
    invite(2, 3)

    assert.notEqual(invites.accept(3, inviteId(1)), null)
    assert.equal(invites.has(2), false)
    assert.deepEqual(closings(2), ['Joueur 3 n’est plus disponible'])
    assert.equal(invites.accept(3, inviteId(2)), null)
})

test('quitter la partie ferme ses invitations envoyées et reçues', t => {
    withTimers(t)
    const { invites, invite, closings } = start()
    invite(1, 2)
    invite(3, 1)

    invites.dropAll(1, who => `${who} s’est déconnecté`)
    assert.equal(invites.has(1) || invites.has(3), false)
    assert.deepEqual(closings(2), ['Joueur 1 s’est déconnecté'])
    assert.deepEqual(closings(3), ['Joueur 1 s’est déconnecté'])
    assert.deepEqual(closings(1), ['Invitation annulée', 'Invitation annulée'])
})

test('une invitation expirée ne réveille pas un combat plus tard', t => {
    withTimers(t)
    const { invites, invite, inviteId, types } = start()
    invite(1, 2)
    invites.decline(2, inviteId(1))

    t.mock.timers.tick(INVITE_MS * 2)
    assert.deepEqual(types(1), ['INVITE_SENT', 'INVITE_CLOSED'])
    assert.deepEqual(types(2), ['INVITE_RECEIVED', 'INVITE_CLOSED'])
})
