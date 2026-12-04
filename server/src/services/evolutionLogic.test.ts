import assert from 'node:assert/strict'
import { test } from 'node:test'
import { nextEvolution, planEvolution, type EvolutionInput } from './evolutionLogic.js'

const student = (overrides: Partial<EvolutionInput> = {}): EvolutionInput => ({
    cardType: 'student', ownedRarity: 'common', ownedQuantity: 6, unlockedRarity: 'common', ...overrides
})

test('une carte commune avec 5 doublons passe en uncommon et débloque la rareté', () => {
    assert.deepEqual(planEvolution(student()), {
        from: 'common', to: 'uncommon', duplicatesSpent: 5, removedFromStack: 6, unlocksNewRarity: true
    })
})

test('le coût diminue à chaque palier', () => {
    const cost = (ownedRarity: EvolutionInput['ownedRarity']) => {
        const plan = planEvolution(student({ ownedRarity, ownedQuantity: 99, unlockedRarity: 'legendary' }))
        return typeof plan === 'string' ? plan : plan.duplicatesSpent
    }
    assert.deepEqual([cost('common'), cost('uncommon'), cost('rare'), cost('epic')], [5, 4, 3, 2])
})

test('ne débloque rien si la rareté visée est déjà débloquée', () => {
    const plan = planEvolution(student({ unlockedRarity: 'rare' }))
    assert.equal(typeof plan === 'string' ? plan : plan.unlocksNewRarity, false)
})

test('refuse sans assez de doublons', () => {
    assert.equal(planEvolution(student({ ownedQuantity: 5 })), 'Il faut 5 doublons pour évoluer, tu en as 4')
    assert.equal(planEvolution(student({ ownedQuantity: 0 })), 'Il faut 5 doublons pour évoluer, tu en as 0')
})

test('refuse une carte légendaire', () => {
    assert.equal(planEvolution(student({ ownedRarity: 'legendary', unlockedRarity: 'legendary' })), 'Cette carte est déjà légendaire')
})

test("donne la prochaine évolution d'un exemplaire", () => {
    assert.deepEqual(nextEvolution('student', 'rare'), { to: 'epic', cost: 3 })
    assert.equal(nextEvolution('student', 'legendary'), null)
    assert.equal(nextEvolution('battle', 'common'), null)
})

test('refuse les cartes qui ne sont pas étudiantes', () => {
    assert.equal(planEvolution(student({ cardType: 'collection' })), 'Seules les cartes étudiantes peuvent évoluer')
    assert.equal(planEvolution(student({ cardType: 'battle' })), 'Seules les cartes étudiantes peuvent évoluer')
})
