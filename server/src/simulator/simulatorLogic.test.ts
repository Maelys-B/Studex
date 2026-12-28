import assert from 'node:assert/strict'
import { test } from 'node:test'
import { gridProfiles, measureCards } from '../battle/cardBalance.js'
import { BOTS } from '../battle/bots/index.js'
import { drain } from '../battle/simulation.js'
import { HttpError } from '../errors/HttpError.js'
import type { DraftCard, SimulationRequest } from '../shared/simulator.js'
import { planSimulation, runReplay, withDrafts } from './simulatorLogic.js'
import { toDraft, toSimulationRequest } from './validation.js'

const cards = gridProfiles('rare').slice(0, 8)
const draft: DraftCard = {
    name: 'Brouillon',
    rarity: 'common',
    hp: 70,
    abilities: [
        { name: 'Frappe', kind: 'attack', cost: 1, value: 25 },
        { name: 'Garde', kind: 'defense', cost: 1, value: 20 },
    ],
}
const request: SimulationRequest = {
    kind: 'cards',
    bot: 'apprenti',
    cardIds: cards.map(card => card.id),
    drafts: [],
    games: 20,
    seed: 1,
}

test('une carte brouillon prend un identifiant positif libre', () => {
    assert.equal(withDrafts(cards, [draft])[0].id, 9)
    assert.equal(withDrafts([], [draft])[0].id, 1)
})

test('le classement de l’interface donne les mêmes scores que le terminal', () => {
    const result = drain(planSimulation(cards, request).run())
    const expected = measureCards(cards, BOTS.get('apprenti')!.chooseAction, 20, 1)

    assert.equal(result.kind, 'cards')
    assert.deepEqual(result.rows.map(row => [row.card.id, row.score]), expected.map(entry => [entry.card.id, entry.score]))
})

test('avec un brouillon, le score d’avant est rappelé sauf pour le brouillon', () => {
    const plan = planSimulation(cards, { ...request, drafts: [draft] })
    const result = drain(plan.run())

    assert.equal(plan.totalSteps, 20)
    assert.equal(result.kind, 'cards')
    for (const row of result.kind === 'cards' ? result.rows : []) assert.equal(row.before === null, row.draft)
})

test('le classement des cartes demande au moins 6 cartes', () => {
    assert.throws(() => planSimulation(cards, { ...request, cardIds: [1, 2, 3, 4, 5] }), HttpError)
})

test('le combat pas à pas se rejoue à l’identique avec la même graine', () => {
    const replay = { botA: 'veteran', botB: 'random', deckA: [1, 2, 3, 4, 5], deckB: [], cardIds: request.cardIds, drafts: [], seed: 3 }
    const first = runReplay(cards, replay)

    assert.deepEqual(first, runReplay(cards, replay))
    assert.ok(first.steps.length > 0)
    assert.deepEqual([...first.sides[0].deck].sort(), cards.slice(0, 5).map(card => card.name).sort())
})

test('le combat pas à pas fournit un état de plateau par action', () => {
    const replay = runReplay(cards, { botA: 'veteran', botB: 'stratege', deckA: [], deckB: [], cardIds: request.cardIds, drafts: [], seed: 3 })
    const final = replay.views[replay.views.length - 1]

    assert.equal(replay.views.length, replay.steps.length + 1)
    assert.ok(replay.views.every(view => view.legalActions.length === 0))
    assert.equal(final.result, replay.result)
    assert.equal(final.me.active.hp, replay.steps[replay.steps.length - 1].fighters[0].active.hp)
    assert.ok(replay.steps.some(step => step.events.some(event => event.type === 'DAMAGE')))
})

test('les requêtes invalides sont refusées', () => {
    assert.throws(() => toSimulationRequest({ ...request, games: 3 }), HttpError)
    assert.throws(() => toSimulationRequest({ ...request, games: 100000 }), HttpError)
    assert.throws(() => toDraft({ ...draft, abilities: [draft.abilities[0]] }), HttpError)
    assert.throws(() => toDraft({ ...draft, hp: -5 }), HttpError)
})
