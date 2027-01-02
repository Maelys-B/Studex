import assert from 'node:assert/strict'
import { test } from 'node:test'
import { K, PLACEMENT_BATTLES, PLACEMENT_K, START_MMR, kFactor, nextMmr, winChance } from './mmrLogic.js'

test('le facteur K tombe de 32 à 16 après les combats de placement', () => {
    assert.equal(kFactor(0), PLACEMENT_K)
    assert.equal(kFactor(PLACEMENT_BATTLES - 1), PLACEMENT_K)
    assert.equal(kFactor(PLACEMENT_BATTLES), K)
    assert.equal(kFactor(500), K)
})

test('deux joueurs de même MMR ont une chance sur deux', () => {
    assert.equal(winChance(START_MMR, START_MMR), 0.5)
})

test('400 points d’écart valent environ 10 chances contre 1', () => {
    assert.ok(Math.abs(winChance(1400, 1000) - 10 / 11) < 0.001)
    assert.ok(Math.abs(winChance(1000, 1400) - 1 / 11) < 0.001)
})

test('à MMR égal, le gain du vainqueur est la moitié du facteur K', () => {
    assert.equal(nextMmr(START_MMR, START_MMR, true, 0), START_MMR + PLACEMENT_K / 2)
    assert.equal(nextMmr(START_MMR, START_MMR, false, 0), START_MMR - PLACEMENT_K / 2)
    assert.equal(nextMmr(START_MMR, START_MMR, true, PLACEMENT_BATTLES), START_MMR + K / 2)
})

test('battre plus fort que soi rapporte plus que battre plus faible', () => {
    const upset = nextMmr(1000, 1400, true, PLACEMENT_BATTLES) - 1000
    const expected = nextMmr(1400, 1000, true, PLACEMENT_BATTLES) - 1400
    assert.ok(upset > expected)
    assert.equal(upset, 15)
    assert.equal(expected, 1)
})

test('perdre contre plus faible que soi coûte plus que perdre contre plus fort', () => {
    const collapse = 1400 - nextMmr(1400, 1000, false, PLACEMENT_BATTLES)
    const normal = 1000 - nextMmr(1000, 1400, false, PLACEMENT_BATTLES)
    assert.ok(collapse > normal)
    assert.equal(collapse, 15)
    assert.equal(normal, 1)
})

test('le MMR ne descend jamais sous zéro', () => {
    assert.equal(nextMmr(10, 10, false, 0), 0)
    assert.equal(nextMmr(20, 10, false, 0), 4)
})

test('le MMR reste un entier', () => {
    const value = nextMmr(1037, 1216, true, 3)
    assert.equal(Number.isInteger(value), true)
})
