import assert from 'node:assert/strict'
import { test } from 'node:test'
import { BOT_AFTER_MS } from '../shared/queue.js'
import {
    MAX_WINDOW, START_WINDOW, WINDOW_EVERY_MS, WINDOW_STEP,
    findPair, mmrWindow, needsBot, type QueueEntry
} from './queueLogic.js'

const NOW = 1_000_000

const entry = (userId: number, mmr: number, waitedMs = 0): QueueEntry => ({ userId, mmr, joinedAt: NOW - waitedMs })

const pairIds = (entries: QueueEntry[], now = NOW) => findPair(entries, now)?.map(found => found.userId) ?? null

test('la fenêtre de MMR s’élargit avec l’attente puis plafonne', () => {
    assert.equal(mmrWindow(0), START_WINDOW)
    assert.equal(mmrWindow(WINDOW_EVERY_MS - 1), START_WINDOW)
    assert.equal(mmrWindow(WINDOW_EVERY_MS), START_WINDOW + WINDOW_STEP)
    assert.equal(mmrWindow(3 * WINDOW_EVERY_MS), START_WINDOW + 3 * WINDOW_STEP)
    assert.equal(mmrWindow(60 * WINDOW_EVERY_MS), MAX_WINDOW)
})

test('ne fait pas de paire avec un seul joueur ou une file vide', () => {
    assert.equal(pairIds([]), null)
    assert.equal(pairIds([entry(1, 1000)]), null)
})

test('apparie deux joueurs dans la fenêtre', () => {
    assert.deepEqual(pairIds([entry(1, 1000), entry(2, 1050)]), [1, 2])
})

test('refuse une paire hors fenêtre tant que l’attente est courte', () => {
    const far = [entry(1, 1000), entry(2, 1200)]
    assert.equal(pairIds(far), null)
})

test('un joueur qui attend longtemps finit par accepter un écart plus large', () => {
    const waited = 4 * WINDOW_EVERY_MS
    assert.equal(pairIds([entry(1, 1000, waited), entry(2, 1200)]), null)
    assert.deepEqual(pairIds([entry(1, 1000, waited), entry(2, 1200, waited)]), [1, 2])
})

test('sert d’abord celui qui attend depuis le plus longtemps', () => {
    const entries = [entry(1, 1000), entry(2, 1000, 10_000), entry(3, 1000, 1000)]
    assert.deepEqual(pairIds(entries), [2, 3])
})

test('choisit le MMR le plus proche parmi les partenaires acceptables', () => {
    const entries = [entry(1, 1000, 10_000), entry(2, 1080), entry(3, 1010), entry(4, 1050)]
    assert.deepEqual(pairIds(entries), [1, 3])
})

test('un joueur seul avec un adversaire trop éloigné attend', () => {
    assert.equal(pairIds([entry(1, 400, 60_000), entry(2, 2000)]), null)
})

test('propose un bot après le délai, pas avant', () => {
    assert.equal(needsBot(entry(1, 1000, BOT_AFTER_MS - 1), NOW), false)
    assert.equal(needsBot(entry(1, 1000, BOT_AFTER_MS), NOW), true)
})

test('n’apparie jamais deux joueurs qui se sont bloqués', () => {
    const blocker = { ...entry(1, 1000), avoid: new Set([2]) }
    assert.equal(pairIds([blocker, entry(2, 1000)]), null)
    assert.equal(pairIds([entry(2, 1000), blocker]), null)
    assert.deepEqual(pairIds([blocker, entry(2, 1000), entry(3, 1100)]), [1, 3])
})
