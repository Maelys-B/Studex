import assert from 'node:assert/strict'
import { test, type TestContext } from 'node:test'
import { BattleError } from '../errors/BattleError.js'
import { LINEUP_MS, type Lineup, type ServerMessage } from '../shared/protocol.js'
import type { BattleCard } from '../shared/type.js'
import { chooseRandomAction } from './bots/randomBot.js'
import { PendingMatches } from './pendingMatches.js'
import type { Fighter } from './setup.js'
import type { Participant } from './room.js'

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

const human = (userId: number): Fighter =>
    ({ kind: 'human', card: null, userId, name: `Joueur ${userId}`, talent: 'guardian', deck: deck() })

const bot = (): Fighter =>
    ({ kind: 'bot', id: 'random', userId: -1, name: 'Bot Novice', talent: 'striker', deck: deck(), chooseAction: chooseRandomAction })

const LINEUP: Lineup = { active: 1, bench: [2, 3] }

function start(options: { createRoom?: () => string } = {}) {
    const opened: { players: Participant[], ranked: boolean }[] = []
    const inbox = new Map<number, ServerMessage[]>()

    const pending = new PendingMatches({
        createRoom: (first, second, ranked = false) => {
            opened.push({ players: [first, second], ranked })
            return options.createRoom ? options.createRoom() : 'battle'
        },
        send: (userId, message) => inbox.set(userId, [...(inbox.get(userId) ?? []), message])
    })

    const messages = (userId: number) => inbox.get(userId) ?? []
    const types = (userId: number) => messages(userId).map(message => message.type)
    const errors = (userId: number) => messages(userId).flatMap(m => (m.type === 'ERROR' ? [m.code] : []))
    const matchId = (userId: number) => {
        const found = messages(userId).find(m => m.type === 'MATCH_FOUND')
        return found?.type === 'MATCH_FOUND' ? found.matchId : ''
    }
    const lineupOf = (index: number, userId: number) => {
        const player = opened[index].players.find(p => p.setup.userId === userId)
        return player && { active: player.setup.active, bench: player.setup.bench }
    }

    return { pending, opened, messages, types, errors, matchId, lineupOf }
}

function withTimers(t: TestContext) {
    t.mock.timers.enable({ apis: ['setTimeout'] })
}

test('prévient les deux joueurs qu’un match est trouvé', t => {
    withTimers(t)
    const { pending, messages, matchId } = start()
    pending.open(human(1), human(2), true)

    for (const userId of [1, 2]) {
        const found = messages(userId)[0]
        assert.equal(found.type, 'MATCH_FOUND')
        assert.equal(found.type === 'MATCH_FOUND' && found.opponentName, `Joueur ${userId === 1 ? 2 : 1}`)
        assert.equal(found.type === 'MATCH_FOUND' && found.opponentIsBot, false)
        assert.equal(found.type === 'MATCH_FOUND' && found.timeLeftMs, LINEUP_MS)
    }
    assert.equal(matchId(1), matchId(2))
    assert.equal(pending.has(1) && pending.has(2), true)
})

test('le combat part quand les deux joueurs ont posé leurs cartes', t => {
    withTimers(t)
    const { pending, opened, types, matchId, lineupOf } = start()
    pending.open(human(1), human(2), true)
    const id = matchId(1)

    pending.setLineup(1, id, LINEUP)
    assert.equal(opened.length, 0)
    assert.deepEqual(types(1), ['MATCH_FOUND', 'LINEUP_SET'])

    pending.setLineup(2, id, { active: 4, bench: [5, 1] })
    assert.equal(opened.length, 1)
    assert.equal(opened[0].ranked, true)
    assert.deepEqual(lineupOf(0, 1), { active: 1, bench: [2, 3] })
    assert.deepEqual(lineupOf(0, 2), { active: 4, bench: [5, 1] })
    assert.equal(pending.has(1) || pending.has(2), false)
})

test('contre un bot, le combat part dès que le joueur a posé ses cartes', t => {
    withTimers(t)
    const { pending, opened, messages, matchId } = start()
    pending.open(human(1), bot(), false)

    const found = messages(1)[0]
    assert.equal(found.type === 'MATCH_FOUND' && found.opponentIsBot, true)

    pending.setLineup(1, matchId(1), LINEUP)
    assert.equal(opened.length, 1)
    assert.equal(opened[0].ranked, false)
    assert.equal(opened[0].players[1].kind, 'bot')
})

test('refuse des cartes de départ invalides sans lancer le combat', t => {
    withTimers(t)
    const { pending, opened, errors, matchId } = start()
    pending.open(human(1), human(2), true)
    const id = matchId(1)

    pending.setLineup(1, id, { active: 99, bench: [2, 3] })
    assert.deepEqual(errors(1), ['INVALID_LINEUP'])
    assert.equal(opened.length, 0)

    pending.setLineup(1, id, LINEUP)
    pending.setLineup(2, id, LINEUP)
    assert.equal(opened.length, 1)
})

test('refuse un match inconnu ou qui n’est pas le sien', t => {
    withTimers(t)
    const { pending, errors, matchId } = start()
    pending.open(human(1), human(2), true)

    pending.setLineup(1, 'autre', LINEUP)
    pending.setLineup(3, matchId(1), LINEUP)
    assert.deepEqual(errors(1), ['UNKNOWN_MATCH'])
    assert.deepEqual(errors(3), ['UNKNOWN_MATCH'])
})

test('au bout du délai, le serveur pose les cartes manquantes et lance le combat', t => {
    withTimers(t)
    const { pending, opened, matchId, lineupOf } = start()
    pending.open(human(1), human(2), true)
    pending.setLineup(1, matchId(1), LINEUP)

    t.mock.timers.tick(LINEUP_MS - 1)
    assert.equal(opened.length, 0)

    t.mock.timers.tick(1)
    assert.equal(opened.length, 1)
    assert.deepEqual(lineupOf(0, 1), LINEUP)
    assert.notEqual(lineupOf(0, 2), undefined)
    assert.equal(pending.has(2), false)
})

test('un joueur qui se déconnecte annule le match et libère son adversaire', t => {
    withTimers(t)
    const { pending, opened, types, matchId } = start()
    pending.open(human(1), human(2), true)
    const id = matchId(1)

    pending.cancel(1)
    assert.equal(pending.has(1) || pending.has(2), false)
    assert.deepEqual(types(2), ['MATCH_FOUND', 'MATCH_CANCELLED'])
    assert.deepEqual(types(1), ['MATCH_FOUND'])

    pending.setLineup(2, id, LINEUP)
    t.mock.timers.tick(LINEUP_MS)
    assert.equal(opened.length, 0)
})

test('une annulation sans match en cours ne fait rien', t => {
    withTimers(t)
    const { pending, types } = start()
    pending.cancel(42)
    assert.deepEqual(types(42), [])
})

test('un combat refusé au démarrage annule le match', t => {
    withTimers(t)
    const { pending, types, errors, matchId } = start({
        createRoom: () => { throw new BattleError('ALREADY_BUSY', 'Tu es déjà en combat ou dans la file') }
    })
    pending.open(human(1), human(2), true)
    const id = matchId(1)
    pending.setLineup(1, id, LINEUP)
    pending.setLineup(2, id, LINEUP)

    for (const userId of [1, 2]) {
        assert.deepEqual(types(userId).slice(-2), ['MATCH_CANCELLED', 'ERROR'])
        assert.deepEqual(errors(userId), ['ALREADY_BUSY'])
    }
})
