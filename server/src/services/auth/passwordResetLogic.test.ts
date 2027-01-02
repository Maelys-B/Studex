import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
    canRequestReset,
    isTokenCurrent,
    RESET_COOLDOWN_MS,
    RESET_TTL_MS,
    resetExpiry,
} from './passwordResetLogic.js'

test('le lien de réinitialisation expire 1 h après l’envoi', () => {
    const sentAt = new Date('2026-12-24T10:00:00Z')
    assert.equal(RESET_TTL_MS, 60 * 60 * 1000)
    assert.equal(resetExpiry(sentAt).getTime() - sentAt.getTime(), RESET_TTL_MS)
})

test('une nouvelle demande n’est possible qu’après le délai d’attente', () => {
    const sentAt = new Date('2026-12-24T10:00:00Z')
    assert.equal(canRequestReset(sentAt, new Date(sentAt.getTime() + RESET_COOLDOWN_MS - 1)), false)
    assert.equal(canRequestReset(sentAt, new Date(sentAt.getTime() + RESET_COOLDOWN_MS)), true)
})

test('un token de connexion n’est valable que s’il porte la version actuelle du compte', () => {
    assert.equal(isTokenCurrent(0, 0), true)
    assert.equal(isTokenCurrent(2, 2), true)
    assert.equal(isTokenCurrent(1, 2), false)
})

test('un token signé avant l’ajout des versions vaut la version 0', () => {
    assert.equal(isTokenCurrent(undefined, 0), true)
    assert.equal(isTokenCurrent(undefined, 1), false)
})
