import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createBattleRandom, createRandom, drawFirstPlayer } from './random.js'
import { validateDeck, validateLineup, type DeckCard } from '../shared/deck.js'
import { chooseRandomAction } from './bots/randomBot.js'
import { applyAction, createBattle, getLegalActions, getPlayerView, forfeit } from './engine.js';
import type { Action, BattleCard, BattleState, PlayerIndex, PlayerSetup } from '../shared/type.js';
import type { Talent } from '../shared/talent.js'

function card(id: number, hp = 80): BattleCard {
    return {
        id, name: `Carte ${id}`, image: null, rarity: 'common', maxHp: hp, hp,
        abilities: [
            { name: 'Coup', kind: 'attack', cost: 1, value: 20 },
            { name: 'Bouclier', kind: 'defense', cost: 1, value: 30 }
        ]
    }
}

function setup(userId: number, ids: number[], talent: Talent = 'guardian'): PlayerSetup {
    return {
        userId,
        talent,
        cards: ids.map(id => card(id)),
        active: ids[0],
        bench: [ids[1], ids[2]],
        reserve: [ids[3], ids[4]]
    }
}

export const twoPlayers = (): [PlayerSetup, PlayerSetup] => 
    [setup(1, [11, 12, 13, 14, 15]), setup(2, [16, 17, 18, 19, 20])]

function play(state: BattleState, player: PlayerIndex, action: Action): BattleState {
    return applyAction(state, player, action).state
}

test('le premier joueur commence avec 1 énergie', () => {
    const state = createBattle(twoPlayers(), 1)
    assert.equal(state.current, 1)
    assert.equal(state.players[1].energy, 1)
    assert.equal(state.players[0].energy, 0)
})

test("aucune action quand ce n'est pas son tour", () => {
    const state = createBattle(twoPlayers(), 0)
    assert.deepEqual(getLegalActions(state, 1), [])
})

test('les capacités demandent assez d\' énergie', () => {
    const state = createBattle(twoPlayers(), 0)
    state.players[0].energy = 0
    const actions = getLegalActions(state, 0)
    assert.ok(!actions.some(a => a.type === 'USE_ABILITY'))
    assert.ok(actions.some(a => a.type === 'PASS'))
})

test('les échanges possibles au départ', () => {
    const state = createBattle(twoPlayers(), 0)
    const switches = getLegalActions(state, 0).filter(a => a.type === 'SWITCH')
    assert.deepEqual(switches, [
        { type: 'SWITCH', from: 11, to: 12 },
        { type: 'SWITCH', from: 11, to: 13 }
    ])
})

test('après un K.O., seul le choix de la remplaçante est permis', () => {
    const state = createBattle(twoPlayers(), 0)
    state.phase = 'choose_next'
    assert.deepEqual(getLegalActions(state, 0), [
        { type: 'CHOOSE_NEXT', cardId: 12 },
        { type: 'CHOOSE_NEXT', cardId: 13 }
    ])
})

test('une attaque retire des PV et passe la main', () => {
    const start = createBattle(twoPlayers(), 0)
    const state = play(start, 0, { type: 'USE_ABILITY', index: 0 })
    assert.equal(state.players[1].cards[16].hp, 60)
    assert.equal(state.players[0].energy, 0)
    assert.equal(state.current, 1)
    assert.equal(state.players[1].energy, 1)
    assert.equal(state.turn, 2)
    assert.equal(start.players[1].cards[16].hp, 80)
})

test('le bouclier absorbe la prochaine attaque', () => {
    let state = createBattle(twoPlayers(), 0)
    state = play(state, 0, { type: 'USE_ABILITY', index: 1 })
    state = play(state, 1, { type: 'USE_ABILITY', index: 0 })
    assert.equal(state.players[0].cards[11].hp, 80)
    assert.equal(state.players[0].shield, 0)
})

test("le bouclier disparaît à la fin du tour adverse", () => {
    let state = createBattle(twoPlayers(), 0)
    state = play(state, 0, { type: 'USE_ABILITY', index: 1 })
    assert.equal(state.players[0].shield, 45)
    state = play(state, 1, { type: 'PASS' })
    assert.equal(state.players[0].shield, 0)
})

test('après un K.O., le joueur choisit sa nouvelle active puis la carte qui monte sur le banc', () => {
    let state = createBattle(twoPlayers(), 0)
    state.players[1].cards[16].hp = 20
    state = play(state, 0, { type: 'USE_ABILITY', index: 0 })
    assert.equal(state.players[0].knockouts, 1)
    assert.equal(state.phase, 'choose_next')
    assert.equal(state.current, 1)
    assert.deepEqual(state.players[1].bench, [17, 18])

    state = play(state, 1, { type: 'CHOOSE_NEXT', cardId: 18 })
    assert.equal(state.players[1].active, 18)
    assert.equal(state.phase, 'choose_bench')
    assert.deepEqual(getLegalActions(state, 1), [
        { type: 'CHOOSE_BENCH', cardId: 19 },
        { type: 'CHOOSE_BENCH', cardId: 20 }
    ])

    state = play(state, 1, { type: 'CHOOSE_BENCH', cardId: 20 })
    assert.deepEqual(state.players[1].bench, [17, 20])
    assert.deepEqual(state.players[1].reserve, [19])
    assert.equal(state.phase, 'action')
})

test('après un K.O., la nouvelle active se choisit seulement sur le banc', () => {
    let state = createBattle(twoPlayers(), 0)
    state.players[1].cards[16].hp = 20
    state = play(state, 0, { type: 'USE_ABILITY', index: 0 })
    assert.throws(() => play(state, 1, { type: 'CHOOSE_NEXT', cardId: 19 }))
})

test('sans banc, la nouvelle active se choisit dans la réserve', () => {
    let state = createBattle(twoPlayers(), 0)
    state.players[1].bench = []
    state.players[1].cards[16].hp = 20
    state = play(state, 0, { type: 'USE_ABILITY', index: 0 })
    assert.deepEqual(getLegalActions(state, 1), [
        { type: 'CHOOSE_NEXT', cardId: 19 },
        { type: 'CHOOSE_NEXT', cardId: 20 }
    ])
    state = play(state, 1, { type: 'CHOOSE_NEXT', cardId: 20 })
    assert.equal(state.players[1].active, 20)
    assert.deepEqual(state.players[1].reserve, [19])
    assert.equal(state.phase, 'action')
})

test("avec une seule carte en réserve, elle monte seule sur le banc", () => {
    let state = createBattle(twoPlayers(), 0)
    state.players[1].reserve = [19]
    state.players[1].cards[16].hp = 20
    state = play(state, 0, { type: 'USE_ABILITY', index: 0 })
    const { state: next, events } = applyAction(state, 1, { type: 'CHOOSE_NEXT', cardId: 17 })
    assert.deepEqual(next.players[1].bench, [18, 19])
    assert.equal(next.phase, 'action')
    assert.deepEqual(events, [
        { type: 'NEXT_ACTIVE', player: 1, cardId: 17 },
        { type: 'RESERVE_UP', player: 1, cardId: 19 }
    ])
})

test('le troisième K.O. donne la victoire', () => {
    let state = createBattle(twoPlayers(), 0)
    state.players[0].knockouts = 2
    state.players[1].cards[16].hp = 20
    state = play(state, 0, { type: 'USE_ABILITY', index: 0 })
    assert.equal(state.phase, 'ended')
    assert.equal(state.result, 0)
})

test('au tour 30, égalité parfaite = match nul', () => {
    let state = createBattle(twoPlayers(), 0)
    state.turn = 30
    state = play(state, 0, { type: 'PASS' })
    assert.equal(state.phase, 'ended')
    assert.equal(state.result, 'draw')
})

test('au tour 30, le plus de PV restants gagne', () => {
    let state = createBattle(twoPlayers(), 0)
    state.turn = 30
    state.players[1].cards[20].hp = 10
    state = play(state, 0, { type: 'PASS' })
    assert.equal(state.result, 0)
})

test('une action interdite est refusée', () => {
    const state = createBattle(twoPlayers(), 0)
    assert.throws(() => play(state, 1, { type: 'PASS' }))
    assert.throws(() => play(state, 0, { type: 'SWITCH', from: 11, to: 99 }))
})

test("la réserve de l'adversaire reste cachée", () => {
    const state = createBattle(twoPlayers(), 0)
    const view = getPlayerView(state, 0)
    assert.equal(view.opponent.reserveCount, 2)
    assert.ok(!('reserve' in view.opponent))
    assert.ok(!JSON.stringify(view).includes('Carte 19'))
    assert.equal(view.me.reserve.length, 2)
})

test("l'adversaire n'a aucune action pendant mon tour", () => {
    const state = createBattle(twoPlayers(), 0)
    assert.equal(getPlayerView(state, 0).yourTurn, true)
    assert.deepEqual(getPlayerView(state, 1).legalActions, [])
})

test('un combat complet se termine', () => {
    let state = createBattle(twoPlayers(), 0)
    while (state.phase !== 'ended') {
        const actions = getLegalActions(state, state.current)
        const action = actions.find(a => a.type === 'USE_ABILITY' && a.index === 0)
            ?? actions.find(a => a.type === 'CHOOSE_NEXT')
            ?? actions[0]
        state = play(state, state.current, action)
    }
    assert.ok(state.turn <= 30)
    assert.equal(state.result, 0)
})

test('striker ajoute 10 dégâts aux attaques', () => {
    const state = createBattle([setup(1, [11, 12, 13, 14, 15], 'striker'), setup(2, [16, 17, 18, 19, 20])], 0)
    const next = play(state, 0, { type: 'USE_ABILITY', index: 0 })
    assert.equal(next.players[1].cards[16].hp, 50)
})

test('energizer donne 1 énergie de plus au départ', () => {
    const energizer = setup(1, [11, 12, 13, 14, 15], 'energizer')
    const other = setup(2, [16, 17, 18, 19, 20])

    assert.equal(createBattle([energizer, other], 0).players[0].energy, 2)

    let state = createBattle([energizer, other], 1)
    assert.equal(state.players[0].energy, 1)
    state = play(state, 1, { type: 'PASS' })
    assert.equal(state.players[0].energy, 2)
})

test('une attaque produit un événement DAMAGE', () => {
    const { events } = applyAction(createBattle(twoPlayers(), 0), 0, { type: 'USE_ABILITY', index: 0 })
    assert.deepEqual(events, [{ type: 'DAMAGE', player: 1, cardId: 16, amount: 20, absorbed: 0 }])
})

test('le bouclier absorbe les dégâts dans le journal', () => {
    const defense = applyAction(createBattle(twoPlayers(), 0), 0, { type: 'USE_ABILITY', index: 1 })
    assert.deepEqual(defense.events, [{ type: 'SHIELD', player: 0, cardId: 11, value: 45 }])

    const attack = applyAction(defense.state, 1, { type: 'USE_ABILITY', index: 0 })
    assert.deepEqual(attack.events, [{ type: 'DAMAGE', player: 0, cardId: 11, amount: 0, absorbed: 20 }])
})

test("un K.O. attend le choix du joueur avant de remonter la réserve", () => {
    const state = createBattle(twoPlayers(), 0)
    state.players[1].cards[16].hp = 20
    const { events } = applyAction(state, 0, { type: 'USE_ABILITY', index: 0 })
    assert.deepEqual(events, [
        { type: 'DAMAGE', player: 1, cardId: 16, amount: 20, absorbed: 0 },
        { type: 'KO', player: 1, cardId: 16 }
    ])
})

test('le dernier K.O. produit un événement END', () => {
    const state = createBattle(twoPlayers(), 0)
    state.players[0].knockouts = 2
    state.players[1].cards[16].hp = 20
    const { events } = applyAction(state, 0, { type: 'USE_ABILITY', index: 0 })
    assert.deepEqual(events.map(e => e.type), ['DAMAGE', 'KO', 'END'])
    assert.deepEqual(events.at(-1), { type: 'END', result: 0 })
})

test('un échange produit un événement SWITCH', () => {
    const { events } = applyAction(createBattle(twoPlayers(), 0), 0, { type: 'SWITCH', from: 11, to: 12 })
    assert.deepEqual(events, [{ type: 'SWITCH', player: 0, from: 11, to: 12 }])
})

test('le choix de la remplaçante produit un événement NEXT_ACTIVE', () => {
    let state = createBattle(twoPlayers(), 0)
    state.players[1].cards[16].hp = 20
    state = play(state, 0, { type: 'USE_ABILITY', index: 0 })
    const { events } = applyAction(state, 1, { type: 'CHOOSE_NEXT', cardId: 18 })
    assert.deepEqual(events, [{ type: 'NEXT_ACTIVE', player: 1, cardId: 18 }])
})

test('la limite de tours produit un événement END', () => {
    const state = createBattle(twoPlayers(), 0)
    state.turn = 30
    const { events } = applyAction(state, 0, { type: 'PASS' })
    assert.deepEqual(events, [{ type: 'END', result: 'draw' }])
})

test('la même graine donne toujours la même suite', () => {
    const a = createRandom(42)
    const b = createRandom(42)
    assert.deepEqual([a(), a(), a()], [b(), b(), b()])
})

test('le tirage au sort est équilibré', () => {
    let zeros = 0
    for (let seed = 0; seed < 1000; seed++) {
        if (drawFirstPlayer(seed) === 0) zeros++
    }
    assert.ok(zeros > 400 && zeros < 600)
})

test('le hasard du combat ne réutilise pas la valeur du tirage au sort', () => {
    const firstValues = Array.from({ length: 1000 }, (_, seed) => seed)
        .filter(seed => drawFirstPlayer(seed) === 1)
        .map(seed => createBattleRandom(seed)())
    const low = firstValues.filter(value => value < 0.5).length

    assert.ok(low > firstValues.length * 0.4 && low < firstValues.length * 0.6)
})

test("abandonner donne la victoire à l'adversaire, même hors de son tour", () => {
    const { state, events } = forfeit(createBattle(twoPlayers(), 0), 1)
    assert.equal(state.phase, 'ended')
    assert.equal(state.result, 0)
    assert.deepEqual(events, [{ type: 'FORFEIT', player: 1 }, { type: 'END', result: 0 }])
})

test('on ne peut pas abandonner un combat terminé', () => {
    const { state } = forfeit(createBattle(twoPlayers(), 0), 1)
    assert.throws(() => forfeit(state, 0))
})

const owned: DeckCard[] = [
    ...[11, 12, 13, 14, 15, 16].map((id): DeckCard => ({ id, type: 'battle' })),
    { id: 1, type: 'collection' },
    { id: 31, type: 'student' }
]

test('un deck de 5 cartes de combat possédées est valide', () => {
    assert.equal(validateDeck([11, 12, 13, 14, 15], owned), null)
})

test('les decks invalides sont refusés', () => {
    assert.equal(validateDeck('abc', owned), 'Deck invalide')
    assert.equal(validateDeck([11, 12, 13, 14, '15'], owned), 'Deck invalide')
    assert.equal(validateDeck([11, 12, 13, 14], owned), 'Le deck doit contenir 5 cartes')
    assert.equal(validateDeck([11, 11, 12, 13, 14], owned), 'Le deck ne peut pas contenir deux fois la même carte')
    assert.equal(validateDeck([11, 12, 13, 14, 20], owned), 'Le deck contient une carte que tu ne possèdes pas')
    assert.equal(validateDeck([11, 12, 13, 14, 1], owned), 'Seules les cartes de combat peuvent être utilisées')
    assert.equal(validateDeck([11, 12, 13, 14, 31], owned), 'Seules les cartes de combat peuvent être utilisées')
})

test('les cartes de départ viennent du deck et sont différentes', () => {
    const deck = [11, 12, 13, 14, 15]
    assert.equal(validateLineup(deck, 11, [12, 13]), null)
    assert.equal(validateLineup(deck, 11, [12]), 'Cartes de départ invalides')
    assert.equal(validateLineup(deck, 11, [11, 12]), 'Les cartes de départ doivent être différentes')
    assert.equal(validateLineup(deck, 11, [12, 16]), 'Les cartes de départ doivent venir du deck')
})

function botBattle(seed: number): BattleState {
    const random = createRandom(seed)
    let state = createBattle(twoPlayers(), drawFirstPlayer(seed))
    while (state.phase !== 'ended') {
        const player = state.current
        state = play(state, player, chooseRandomAction(getPlayerView(state, player), random))
    }
    return state
}

test('le bot aléatoire termine 1000 combats sans action interdite', () => {
    for (let seed = 0; seed < 1000; seed++) {
        const state = botBattle(seed)
        assert.ok(state.turn <= 30)
        assert.notEqual(state.result, null)
    }
})

test('la même graine rejoue exactement le même combat', () => {
    assert.deepEqual(botBattle(42), botBattle(42))
})
test("on ne peut pas échanger une carte du banc avec la réserve", () => {
    assert.throws(() => play(createBattle(twoPlayers(), 0), 0, { type: 'SWITCH', from: 12, to: 14 }))
})

test("échanger l'active avec le banc garde les 5 cartes", () => {
    const state = play(createBattle(twoPlayers(), 0), 0, { type: 'SWITCH', from: 11, to: 13 })
    const me = state.players[0]
    assert.equal(me.active, 13)
    assert.deepEqual(me.bench, [12, 11])
    assert.equal(new Set([me.active, ...me.bench, ...me.reserve]).size, 5)
})
