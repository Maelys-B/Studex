import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isSameStudentCard } from './studentCardChanges.js'

const card = () => ({
    name: 'Admin.T',
    subtitle: 'Promo 2026',
    color: '#123456',
    avatar: { pose: 0, skin: '#c68642', hair: 1, eyes: 2, mouth: 0, outfit: 3 }
})

test('une carte identique ne change pas', () => {
    assert.equal(isSameStudentCard(card(), card()), true)
})

test("l'ordre des clés de l'avatar ne compte pas", () => {
    const next = { ...card(), avatar: { outfit: 3, mouth: 0, eyes: 2, hair: 1, skin: '#c68642', pose: 0 } }
    assert.equal(isSameStudentCard(card(), next), true)
})

test('un sous-titre vide vaut un sous-titre absent', () => {
    assert.equal(isSameStudentCard({ ...card(), subtitle: null }, { ...card(), subtitle: '' }), true)
})

test('changer le nom, la couleur ou l\'avatar est une modification', () => {
    assert.equal(isSameStudentCard(card(), { ...card(), name: 'Admin.X' }), false)
    assert.equal(isSameStudentCard(card(), { ...card(), color: '#000000' }), false)
    assert.equal(isSameStudentCard(card(), { ...card(), avatar: { ...card().avatar, hair: 4 } }), false)
})
