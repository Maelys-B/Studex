import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseActiveBattle, toInterruptedBattle, type ActiveBattle } from './interruptedBattleLogic.js'

const entry: ActiveBattle = {
    id: 'abc', playerAId: 1, playerBId: null, botId: 'bot-1000',
    ranked: false, seed: 42, startedAt: '2026-12-23T10:00:00.000Z'
}

test('un combat coupé devient un nul qui n’est pas une fin normale', () => {
    const battle = toInterruptedBattle(entry, new Date('2026-12-23T10:05:00.000Z'))
    assert.equal(battle.result, 'draw')
    assert.equal(battle.normal_finish, false)
    assert.equal(battle.turns, 0)
    assert.deepEqual(battle.started_at, new Date(entry.startedAt))
})

test('une entrée relue depuis Redis redonne le même combat', () => {
    assert.deepEqual(parseActiveBattle(JSON.stringify(entry)), entry)
})

test('une entrée abîmée est ignorée', () => {
    assert.equal(parseActiveBattle('pas du json'), null)
    assert.equal(parseActiveBattle('null'), null)
    assert.equal(parseActiveBattle(JSON.stringify({ ...entry, seed: 'x' })), null)
    assert.equal(parseActiveBattle(JSON.stringify({ ...entry, startedAt: 'hier' })), null)
})
