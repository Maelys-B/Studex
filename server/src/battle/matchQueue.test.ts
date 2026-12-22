import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { ServerMessage } from '../shared/protocol.js'
import { BOT_AFTER_MS } from '../shared/queue.js'
import type { BattleCard } from '../shared/type.js'
import { chooseRandomAction } from './bots/randomBot.js'
import { MatchQueue } from './matchQueue.js'
import type { Fighter } from './setup.js'

const NOW = 1_000_000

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

type Opened = { first: Fighter, second: Fighter, ranked: boolean }

function start(options: { openMatch?: () => string, loadBot?: () => Promise<Fighter> } = {}) {
    const opened: Opened[] = []
    const inbox = new Map<number, ServerMessage[]>()

    const queue = new MatchQueue({
        openMatch: (first, second, ranked) => {
            opened.push({ first, second, ranked })
            return options.openMatch ? options.openMatch() : 'match'
        },
        loadBot: options.loadBot ?? (() => Promise.resolve(bot())),
        send: (userId, message) => inbox.set(userId, [...(inbox.get(userId) ?? []), message])
    })

    const types = (userId: number) => (inbox.get(userId) ?? []).map(message => message.type)
    const errors = (userId: number) => (inbox.get(userId) ?? []).flatMap(m => (m.type === 'ERROR' ? [m.code] : []))
    const userIds = (index: number) => opened[index] && [opened[index].first, opened[index].second].map(f => f.userId)

    return { queue, opened, types, errors, userIds }
}

test('un joueur seul reste dans la file et reçoit QUEUE_JOINED', () => {
    const { queue, opened, types } = start()
    queue.join(1, 1000, human(1), NOW)

    assert.deepEqual(types(1), ['QUEUE_JOINED'])
    assert.equal(queue.has(1), true)
    assert.equal(opened.length, 0)
})

test('deux joueurs de MMR proche ouvrent un match classé', () => {
    const { queue, opened, userIds } = start()
    queue.join(1, 1000, human(1), NOW)
    queue.join(2, 1040, human(2), NOW)

    assert.equal(opened.length, 1)
    assert.deepEqual(userIds(0), [1, 2])
    assert.equal(opened[0].ranked, true)
    assert.equal(queue.size(), 0)
})

test('deux joueurs trop éloignés restent dans la file', () => {
    const { queue, opened } = start()
    queue.join(1, 1000, human(1), NOW)
    queue.join(2, 1500, human(2), NOW)

    assert.equal(opened.length, 0)
    assert.equal(queue.size(), 2)
})

test('quitter la file renvoie QUEUE_LEFT une seule fois', () => {
    const { queue, types } = start()
    queue.join(1, 1000, human(1), NOW)

    assert.equal(queue.leave(1), true)
    assert.equal(queue.leave(1), false)
    assert.deepEqual(types(1), ['QUEUE_JOINED', 'QUEUE_LEFT'])
})

test('bascule sur un bot quand la file reste vide, en non classé', async () => {
    const { queue, opened, userIds } = start()
    queue.join(1, 1000, human(1), NOW)

    queue.tick(NOW + BOT_AFTER_MS - 1)
    assert.equal(opened.length, 0)

    queue.tick(NOW + BOT_AFTER_MS)
    await Promise.resolve()
    assert.equal(opened.length, 1)
    assert.deepEqual(userIds(0), [1, -1])
    assert.equal(opened[0].ranked, false)
    assert.equal(queue.size(), 0)
})

test('un bot indisponible sort le joueur de la file avec une erreur', async t => {
    t.mock.method(console, 'error', () => {})
    const { queue, opened, types, errors } = start({ loadBot: () => Promise.reject(new Error('pas de cartes')) })
    queue.join(1, 1000, human(1), NOW)
    queue.tick(NOW + BOT_AFTER_MS)
    await Promise.resolve()

    assert.equal(opened.length, 0)
    assert.deepEqual(types(1), ['QUEUE_JOINED', 'QUEUE_LEFT', 'ERROR'])
    assert.deepEqual(errors(1), ['SERVER_ERROR'])
})

test('un match refusé rend la main aux deux joueurs', t => {
    t.mock.method(console, 'error', () => {})
    const { queue, errors, types } = start({ openMatch: () => { throw new Error('refusé') } })
    queue.join(1, 1000, human(1), NOW)
    queue.join(2, 1000, human(2), NOW)

    assert.equal(queue.size(), 0)
    for (const userId of [1, 2]) {
        assert.deepEqual(types(userId).slice(-2), ['QUEUE_LEFT', 'ERROR'])
        assert.deepEqual(errors(userId), ['SERVER_ERROR'])
    }
})

test('apparie chaque arrivant avec le joueur le plus proche déjà en attente', () => {
    const { queue, opened, userIds } = start()
    queue.join(1, 1000, human(1), NOW)
    queue.join(2, 1500, human(2), NOW)
    queue.join(3, 1510, human(3), NOW)
    queue.join(4, 1010, human(4), NOW)

    assert.equal(opened.length, 2)
    assert.deepEqual(userIds(0), [2, 3])
    assert.deepEqual(userIds(1), [1, 4])
    assert.equal(queue.size(), 0)
})

test('deux joueurs qui se sont bloqués ne sont pas appariés, chacun finit contre un bot', async () => {
    const { queue, opened } = start()
    queue.join(1, 1000, human(1), NOW, new Set([2]))
    queue.join(2, 1000, human(2), NOW)

    assert.equal(opened.length, 0)
    assert.equal(queue.size(), 2)

    queue.tick(NOW + BOT_AFTER_MS)
    await new Promise(resolve => setImmediate(resolve))
    assert.equal(opened.length, 2)
    assert.equal(opened.every(match => match.second.kind === 'bot' && !match.ranked), true)
})
