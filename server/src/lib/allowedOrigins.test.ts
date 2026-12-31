import assert from 'node:assert/strict'
import { test } from 'node:test'
import { parseAllowedOrigins } from './allowedOrigins.js'

test('réunit les adresses, retire le slash final et les doublons', () => {
    assert.deepEqual(
        parseAllowedOrigins('http://localhost:5173/', ' http://localhost:8081, http://localhost:5173'),
        ['http://localhost:5173', 'http://localhost:8081']
    )
})

test('ignore les valeurs absentes ou vides', () => {
    assert.deepEqual(parseAllowedOrigins(undefined, ''), [])
})

test('refuse une adresse invalide', () => {
    assert.throws(() => parseAllowedOrigins('studex'))
})