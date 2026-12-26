import assert from 'node:assert/strict'
import { test } from 'node:test'
import { formatCountdown } from './countdown.js'

test('moins d’une heure : minutes et secondes', () => {
    assert.equal(formatCountdown(30_000), '0:30')
    assert.equal(formatCountdown(60_000), '1:00')
    assert.equal(formatCountdown(61_000), '1:01')
})

test('une heure ou plus : heures, minutes et secondes', () => {
    assert.equal(formatCountdown(3_600_000), '1:00:00')
    assert.equal(formatCountdown(28_814_197), '8:00:15')
})

test('une fraction de seconde compte pour une seconde entière', () => {
    assert.equal(formatCountdown(500), '0:01')
})

test('zéro ou négatif s’affiche 0:00', () => {
    assert.equal(formatCountdown(0), '0:00')
    assert.equal(formatCountdown(-5000), '0:00')
})
