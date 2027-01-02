import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { LoggedAction, Participant } from '../../battle/room.js'
import { isNormalFinish } from './battleRecordLogic.js'

const setup: Participant['setup'] = { userId: 1, talent: 'striker', cards: [], active: 1, bench: [2, 3], reserve: [4, 5] }
const human: Participant = { kind: 'human', name: 'Joueur', card: null, setup }
const bot: Participant = { kind: 'bot', id: 'random', name: 'Bot Novice', card: null, setup, chooseAction: view => view.legalActions[0] }

const passed: LoggedAction[] = [{ player: 0, action: { type: 'PASS' } }]
const forfeited: LoggedAction[] = [...passed, { player: 0, action: { type: 'FORFEIT' } }]

test('un abandon contre un bot n’est pas une fin normale', () => {
    assert.equal(isNormalFinish([human, bot], forfeited), false)
    assert.equal(isNormalFinish([bot, human], forfeited), false)
})

test('un combat contre un bot joué jusqu’au bout reste une fin normale', () => {
    assert.equal(isNormalFinish([human, bot], passed), true)
})

test('un abandon entre deux joueurs reste une fin normale', () => {
    assert.equal(isNormalFinish([human, human], forfeited), true)
})
