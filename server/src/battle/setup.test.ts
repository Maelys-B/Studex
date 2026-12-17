import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createRandom } from './random.js'
import type { Lineup } from '../shared/protocol.js'
import { buildSetup, randomDeck, randomLineup, toBattleCards, type StoredCard } from './setup.js'

function stored(id: number): StoredCard {
    return {
        id, name: `Carte ${id}`, image: null, rarity: 'common', hp: 80,
        attacks: [
            { name: 'Coup', kind: 'attack', energy_cost: 1, damage: 30 },
            { name: 'Garde', kind: 'defense', energy_cost: 2, damage: 20 }
        ]
    }
}

const cards = (count: number) => toBattleCards(Array.from({ length: count }, (_, i) => stored(i + 1)))

test('transforme une carte de la base en carte de combat', () => {
    assert.deepEqual(toBattleCards([stored(7)]), [{
        id: 7, name: 'Carte 7', image: null, rarity: 'common', maxHp: 80, hp: 80,
        abilities: [
            { name: 'Coup', kind: 'attack', cost: 1, value: 30 },
            { name: 'Garde', kind: 'defense', cost: 2, value: 20 }
        ]
    }])
})

test('ignore une carte sans points de vie ou sans deux capacités', () => {
    const broken: StoredCard[] = [{ ...stored(1), hp: null }, { ...stored(2), attacks: [stored(2).attacks[0]] }]
    assert.deepEqual(toBattleCards(broken), [])
})

test('met en réserve les deux cartes du deck qui ne commencent pas', () => {
    const setup = buildSetup(1, 'striker', cards(5), { active: 3, bench: [5, 1] })
    assert.ok(typeof setup !== 'string')
    assert.equal(setup.active, 3)
    assert.deepEqual(setup.bench, [5, 1])
    assert.deepEqual(setup.reserve, [2, 4])
    assert.equal(setup.cards.length, 5)
})

test('la réserve ne dépend plus du hasard', () => {
    const lineup: Lineup = { active: 2, bench: [4, 5] }
    const first = buildSetup(1, 'striker', cards(5), lineup)
    const second = buildSetup(1, 'striker', cards(5), lineup)
    assert.deepEqual(first, second)
})

test('refuse des cartes de départ invalides ou un deck qui ne fait pas 5 cartes', () => {
    assert.equal(typeof buildSetup(1, 'striker', cards(5), { active: 3, bench: [3, 5] }), 'string')
    assert.equal(typeof buildSetup(1, 'striker', cards(5), { active: 3, bench: [5, 99] }), 'string')
    assert.equal(buildSetup(1, 'striker', cards(4), { active: 1, bench: [2, 3] }), 'Il te faut un deck de 5 cartes de combat')
    assert.equal(buildSetup(1, 'striker', cards(8), { active: 1, bench: [2, 3] }), 'Il te faut un deck de 5 cartes de combat')
})

test('tire un deck de 5 cartes pour le bot', () => {
    const deck = randomDeck(cards(10), createRandom(4))
    assert.ok(deck)
    assert.equal(deck.length, 5)
    assert.equal(new Set(deck.map(card => card.id)).size, 5)
    assert.equal(randomDeck(cards(4), createRandom(4)), null)
})

test('tire trois cartes de départ différentes pour le bot', () => {
    const lineup = randomLineup(cards(10), createRandom(3))
    assert.ok(lineup)
    assert.equal(new Set([lineup.active, ...lineup.bench]).size, 3)
    assert.equal(randomLineup(cards(2), createRandom(3)), null)
})
