import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { BattleCard } from '../shared/type.js'
import { chooseTacticalAction } from './bots/tacticalBot.js'
import { duelPools, gridProfiles, gridViolations, measureCards, profileOf, RARITIES } from './cardBalance.js'

test('les profils de la grille respectent la grille pour chaque rareté', () => {
    for (const rarity of RARITIES) {
        const profiles = gridProfiles(rarity)
        assert.equal(profiles.length, 12)
        assert.ok(profiles.every(card => gridViolations(card).length === 0))
        assert.equal(new Set(profiles.map(profileOf)).size, 12)
    }
})

test('une carte au-dessus des plafonds est signalée', () => {
    const card: BattleCard = { ...gridProfiles('common')[0], maxHp: 120 }
    assert.deepEqual(gridViolations(card), ['PV 120'])
})

test('une carte à deux attaques a un plafond de PV plus bas', () => {
    const profiles = gridProfiles('rare')
    const twoAttacks = profiles.find(card => profileOf(card) === 'A1 + A2')
    const mixed = profiles.find(card => profileOf(card) === 'A1 + D2')
    assert.ok(twoAttacks && mixed)

    assert.equal(twoAttacks.maxHp, 74)
    assert.equal(mixed.maxHp, 80)
    assert.deepEqual(gridViolations({ ...twoAttacks, maxHp: 75 }), ['PV 75'])
    assert.deepEqual(gridViolations({ ...mixed, maxHp: 80 }), [])
})

test('une carte avec une attaque de coût 3 et une défense a un plafond de PV plus haut', () => {
    const profiles = gridProfiles('rare')
    const maxHpOf = (profile: string) => profiles.find(card => profileOf(card) === profile)?.maxHp

    for (const profile of ['A3 + D1', 'A3 + D2', 'A3 + D3']) assert.equal(maxHpOf(profile), 88)
    for (const profile of ['A1 + D3', 'A2 + D3']) assert.equal(maxHpOf(profile), 80)
    assert.equal(maxHpOf('A2 + A3'), 74)

    const heavy = profiles.find(card => profileOf(card) === 'A3 + D1')
    assert.ok(heavy)
    assert.deepEqual(gridViolations({ ...heavy, maxHp: 89 }), ['PV 89'])
})

test('un paquet bien plus fort gagne plus souvent', () => {
    const weak = gridProfiles('common').map(card => ({ ...card, maxHp: 30, hp: 30 }))
    assert.ok(duelPools(gridProfiles('legendary'), weak, chooseTacticalAction, 100, 1) > 0.8)
})

test('la mesure par carte est reproductible et ne compte que les combats où un seul camp a la carte', () => {
    const cards = gridProfiles('rare')
    const first = measureCards(cards, chooseTacticalAction, 100, 4)

    assert.deepEqual(first, measureCards(cards, chooseTacticalAction, 100, 4))
    assert.ok(first.every(entry => entry.games > 0 && entry.games < 100))
    assert.ok(first.every(entry => entry.score >= 0 && entry.score <= 1))
})
