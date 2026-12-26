import assert from 'node:assert/strict'
import { test } from 'node:test'
import { blockDurationMs, formatWait, msUntilMidnight, shouldReportToModeration } from './abusePenaltyLogic.js'

const NOW = new Date('2026-12-26T12:00:00Z')

test('la première infraction bloque 30 secondes', () => {
    assert.equal(blockDurationMs(1, NOW), 30_000)
})

test('la deuxième infraction bloque 1 minute', () => {
    assert.equal(blockDurationMs(2, NOW), 60_000)
})

test('à partir de la troisième, le blocage dure jusqu’à minuit', () => {
    assert.equal(blockDurationMs(3, NOW), msUntilMidnight(NOW))
    assert.equal(blockDurationMs(4, NOW), msUntilMidnight(NOW))
})

test('minuit se calcule à l’heure de Paris, en hiver comme en été', () => {
    assert.equal(msUntilMidnight(new Date('2026-12-26T21:30:00Z')), 90 * 60_000)
    assert.equal(msUntilMidnight(new Date('2026-07-01T10:00:00Z')), 12 * 3_600_000)
})

test('à une seconde de minuit il reste une seconde', () => {
    assert.equal(msUntilMidnight(new Date('2026-12-26T22:59:59Z')), 1000)
})

test('l’attente s’écrit en secondes, minutes ou heures arrondies vers le haut', () => {
    assert.equal(formatWait(30_000), '30 s')
    assert.equal(formatWait(1), '1 s')
    assert.equal(formatWait(61_000), '2 min')
    assert.equal(formatWait(3_599_000), '1 h')
    assert.equal(formatWait(5_400_000), '2 h')
})

test('la modération est prévenue à partir de la troisième infraction', () => {
    assert.equal(shouldReportToModeration(1), false)
    assert.equal(shouldReportToModeration(2), false)
    assert.equal(shouldReportToModeration(3), true)
    assert.equal(shouldReportToModeration(4), true)
})
