import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { BattleCard } from '../shared/type.js'
import { chooseRandomAction } from './bots/randomBot.js'
import { chooseTacticalAction } from './bots/tacticalBot.js'
import { playMatchup, playTournament, score, type SimulatedBot } from './simulation.js'

const cards: BattleCard[] = Array.from({ length: 8 }, (_, index) => ({
    id: index + 1,
    name: `Carte ${index + 1}`,
    image: null,
    rarity: 'common',
    maxHp: 60 + index * 5,
    hp: 60 + index * 5,
    abilities: [
        { name: 'Frappe', kind: 'attack', cost: 1, value: 20 + index },
        { name: 'Grosse frappe', kind: 'attack', cost: 2, value: 40 + index },
    ],
}))

const novice: SimulatedBot = { id: 'novice', name: 'Novice', chooseAction: chooseRandomAction }
const tactical: SimulatedBot = { id: 'tactical', name: 'Tactique', chooseAction: chooseTacticalAction }

test('la même graine donne le même résultat', () => {
    assert.deepEqual(playMatchup(tactical, novice, cards, 40, 7), playMatchup(tactical, novice, cards, 40, 7))
})

test('chaque combat est compté une seule fois', () => {
    const { wins, draws, losses } = playMatchup(tactical, novice, cards, 40, 1)
    assert.equal(wins + draws + losses, 40)
})

test('un bot contre lui-même obtient exactement 50 % grâce au miroir', () => {
    assert.equal(score(playMatchup(tactical, tactical, cards, 40, 3)), 0.5)
})

test('chaque bot commence la moitié des combats', () => {
    const starts = { first: 0, second: 0 }
    const spy = (name: keyof typeof starts): SimulatedBot => ({
        id: name,
        name,
        chooseAction: (view, random) => {
            if (view.turn === 1) starts[name]++
            return chooseRandomAction(view, random)
        },
    })

    playMatchup(spy('first'), spy('second'), cards, 20, 5)

    assert.deepEqual(starts, { first: 10, second: 10 })
})

test('le tournoi fait jouer chaque paire une fois', () => {
    const third: SimulatedBot = { ...novice, id: 'third' }
    assert.equal(playTournament([novice, tactical, third], cards, 2, 1).length, 3)
})

test('un nombre de combats impair est refusé', () => {
    assert.throws(() => playMatchup(tactical, novice, cards, 3, 1))
})
