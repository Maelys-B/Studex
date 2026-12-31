import assert from 'node:assert/strict'
import { test } from 'node:test'
import { computeRefunds, deletionCutoff, deletionDate } from './accountDeletionLogic.js'

test('le compte est supprimé 7 jours après la demande', () => {
    assert.deepEqual(deletionDate(new Date('2027-01-01T10:00:00Z')), new Date('2027-01-08T10:00:00Z'))
    assert.deepEqual(deletionCutoff(new Date('2027-01-08T10:00:00Z')), new Date('2027-01-01T10:00:00Z'))
})

test('additionne la valeur de toutes les raretés d’un même joueur', () => {
    const refunds = computeRefunds([
        { user_id: 2, rarity: 'common', quantity: 3 },
        { user_id: 2, rarity: 'legendary', quantity: 1 },
        { user_id: 3, rarity: 'rare', quantity: 2 },
    ], 1)
    assert.deepEqual([...refunds], [[2, 63], [3, 12]])
})

test('ne rembourse pas le joueur supprimé', () => {
    assert.equal(computeRefunds([{ user_id: 1, rarity: 'epic', quantity: 1 }], 1).size, 0)
})