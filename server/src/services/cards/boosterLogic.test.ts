import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pickStudent } from './boosterLogic.js'
import type { Card, Rarity } from '../../types.js'

const student = (id: number, rarity: Rarity): Card => ({ id, name: `Étudiant ${id}`, position_collection: 0, rarity, type: 'student' })
const collection = (id: number, rarity: Rarity): Card => ({ id, name: `Carte ${id}`, position_collection: id, rarity, type: 'collection' })

test("l'exemplaire tiré prend la rareté tirée, pas la rareté débloquée", () => {
    const card = pickStudent([student(1, 'epic')], 'uncommon')
    assert.deepEqual([card.id, card.rarity], [1, 'uncommon'])
})

test('ne tire que les étudiants qui ont débloqué la rareté', () => {
    const pool = [student(1, 'common'), student(2, 'rare'), collection(3, 'legendary')]
    for (let i = 0; i < 50; i++) {
        assert.equal(pickStudent(pool, 'rare').id, 2)
    }
})

test("descend d'un cran si personne n'a débloqué la rareté tirée", () => {
    const card = pickStudent([student(1, 'common'), student(2, 'uncommon')], 'legendary')
    assert.deepEqual([card.id, card.rarity], [2, 'uncommon'])
})

test('un étudiant commun peut toujours sortir en commune', () => {
    const card = pickStudent([student(1, 'common')], 'legendary')
    assert.deepEqual([card.id, card.rarity], [1, 'common'])
})

test("échoue s'il n'y a aucune carte étudiante", () => {
    assert.throws(() => pickStudent([collection(1, 'common')], 'common'))
})
