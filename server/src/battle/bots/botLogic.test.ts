import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createRandom } from '../random.js'
import type { Ability, BattleCard, PlayerView } from '../../shared/type.js'
import { affordableAbilities, damageThrough, incomingThreat, killers, sturdiest, survivors } from './botLogic.js'
import { chooseTacticalAction } from './tacticalBot.js'
import { chooseExpertAction } from './expertBot.js'
import { botForMmr, BOTS, withMistakes } from './index.js'
import { chooseVeteranAction, imagineState } from './veteranBot.js'

const hit = (value: number, cost = 1): Ability => ({ name: `Coup ${value}`, kind: 'attack', cost, value })
const guard = (value: number, cost = 1): Ability => ({ name: `Garde ${value}`, kind: 'defense', cost, value })

function card(id: number, hp: number, abilities: [Ability, Ability]): BattleCard {
    return { id, name: `Carte ${id}`, image: null, rarity: 'common', maxHp: 100, hp, abilities }
}

function view(overrides: {
    active?: BattleCard,
    bench?: BattleCard[],
    reserve?: BattleCard[],
    energy?: number,
    knockouts?: number,
    foeActive?: BattleCard,
    foeEnergy?: number,
    foeShield?: number,
    phase?: PlayerView['phase'],
} = {}): PlayerView {
    const active = overrides.active ?? card(1, 100, [hit(30), guard(20)])
    const foeActive = overrides.foeActive ?? card(9, 100, [hit(30), guard(20)])
    const bench = overrides.bench ?? []
    const reserve = overrides.reserve ?? []
    const phase = overrides.phase ?? 'action'

    const legalActions: PlayerView['legalActions'] =
        phase === 'choose_next'
            ? [...bench, ...reserve].map(c => ({ type: 'CHOOSE_NEXT', cardId: c.id }))
            : phase === 'choose_bench'
                ? reserve.map(c => ({ type: 'CHOOSE_BENCH', cardId: c.id }))
                : [
                    { type: 'PASS' },
                    ...active.abilities.flatMap((ability, i) =>
                        ability.cost <= (overrides.energy ?? 3) ? [{ type: 'USE_ABILITY' as const, index: i as 0 | 1 }] : []
                    ),
                    ...bench.map(c => ({ type: 'SWITCH' as const, from: active.id, to: c.id })),
                ]

    return {
        you: 0,
        turn: 3,
        maxTurns: 30,
        yourTurn: true,
        phase,
        result: null,
        me: {
            userId: 1, active, bench, reserve, reserveCount: reserve.length,
            energy: overrides.energy ?? 3, shield: 0, knockouts: overrides.knockouts ?? 0, talent: 'striker',
        },
        opponent: {
            userId: 2, active: foeActive, bench: [], reserveCount: 2,
            energy: overrides.foeEnergy ?? 2, shield: overrides.foeShield ?? 0, knockouts: 0, talent: 'guardian',
        },
        legalActions,
    }
}

test('le bouclier adverse absorbe les dégâts', () => {
    assert.equal(damageThrough(40, 0), 40)
    assert.equal(damageThrough(40, 15), 25)
    assert.equal(damageThrough(10, 30), 0)
})

test('ne retient que les capacités payables, bonus de talent inclus', () => {
    const options = affordableAbilities(view({ energy: 1, active: card(1, 100, [hit(30, 1), hit(50, 3)]) }))
    assert.equal(options.length, 1)
    assert.equal(options[0].damage, 40)
})

test('la menace est la plus forte attaque que l\'adversaire pourra payer au tour suivant', () => {
    const foe = card(9, 100, [hit(20, 1), hit(60, 4)])
    assert.equal(incomingThreat(view({ foeActive: foe, foeEnergy: 2 })), 20)
    assert.equal(incomingThreat(view({ foeActive: foe, foeEnergy: 3 })), 60)
})

test('une capacité de défense ne compte pas comme une menace', () => {
    assert.equal(incomingThreat(view({ foeActive: card(9, 100, [guard(80, 1), guard(90, 1)]) })), 0)
})

test('repère les attaques qui mettent KO, la moins chère en premier', () => {
    const me = card(1, 100, [hit(40, 3), hit(30, 1)])
    const found = killers(view({ active: me, foeActive: card(9, 35, [hit(10), guard(10)]) }))
    assert.equal(found.length, 2)
    assert.equal(found[0].ability.cost, 1)
})

test('choisit la carte la plus solide et celles qui survivent à la menace', () => {
    const cards = [card(1, 20, [hit(10), guard(10)]), card(2, 70, [hit(10), guard(10)])]
    assert.equal(sturdiest(cards)?.id, 2)
    assert.equal(sturdiest([]), null)
    assert.deepEqual(survivors(cards, 50).map(c => c.id), [2])
})

test('le bot tacticien achève une carte adverse quand il le peut', () => {
    const action = chooseTacticalAction(
        view({ active: card(1, 100, [hit(30), guard(50)]), foeActive: card(9, 25, [hit(90), guard(10)]) }),
        createRandom(1)
    )
    assert.deepEqual(action, { type: 'USE_ABILITY', index: 0 })
})

test('le bot tacticien se protège quand il mourrait sinon', () => {
    const action = chooseTacticalAction(
        view({ active: card(1, 30, [hit(10), guard(60)]), foeActive: card(9, 100, [hit(50, 1), hit(50, 1)]) }),
        createRandom(1)
    )
    assert.deepEqual(action, { type: 'USE_ABILITY', index: 1 })
})

test('le bot tacticien change de carte si le bouclier ne suffit pas', () => {
    const action = chooseTacticalAction(
        view({
            active: card(1, 20, [hit(10), guard(5)]),
            bench: [card(2, 95, [hit(10), guard(10)])],
            foeActive: card(9, 100, [hit(80, 1), hit(80, 1)]),
        }),
        createRandom(1)
    )
    assert.deepEqual(action, { type: 'SWITCH', from: 1, to: 2 })
})

test('le bot tacticien reprend la carte la plus solide après un KO', () => {
    const action = chooseTacticalAction(
        view({ phase: 'choose_next', bench: [card(2, 15, [hit(10), guard(10)]), card(3, 80, [hit(10), guard(10)])] }),
        createRandom(1)
    )
    assert.deepEqual(action, { type: 'CHOOSE_NEXT', cardId: 3 })
})

test('le bot stratège préfère l\'attaque qui gagne le combat', () => {
    const action = chooseExpertAction(
        view({
            active: card(1, 100, [hit(80, 3), hit(30, 1)]),
            foeActive: card(9, 35, [hit(10), guard(10)]),
            knockouts: 2,
        }),
        createRandom(1)
    )
    assert.deepEqual(action, { type: 'USE_ABILITY', index: 1 })
})

test('le bot stratège tient compte du bouclier adverse', () => {
    const action = chooseExpertAction(
        view({
            active: card(1, 100, [hit(30, 1), hit(45, 2)]),
            foeActive: card(9, 100, [hit(10), guard(10)]),
            foeShield: 40,
        }),
        createRandom(1)
    )
    assert.deepEqual(action, { type: 'USE_ABILITY', index: 1 })
})

test('le bot stratège ne gaspille pas une défense sans menace', () => {
    const action = chooseExpertAction(
        view({ active: card(1, 100, [hit(25, 1), guard(90, 1)]), foeActive: card(9, 100, [guard(10), guard(10)]) }),
        createRandom(1)
    )
    assert.deepEqual(action, { type: 'USE_ABILITY', index: 0 })
})

test('les profils couvrent les quatre niveaux de MMR et portent tous l\'étiquette Bot', () => {
    assert.deepEqual([...BOTS.values()].map(bot => bot.mmr), [800, 1000, 1200, 1400])
    assert.ok([...BOTS.values()].every(bot => bot.name.startsWith('Bot ')))
    assert.ok([...BOTS.values()].every(bot => bot.userId < 0))
    assert.equal(botForMmr(780).mmr, 800)
    assert.equal(botForMmr(1150).mmr, 1200)
    assert.equal(botForMmr(9000).mmr, 1400)
})

test('le taux d\'erreur remplace parfois le choix du bot', () => {
    const always = withMistakes(() => ({ type: 'PASS' }), 1)
    const never = withMistakes(() => ({ type: 'PASS' }), 0)
    const state = view({ active: card(1, 100, [hit(30), guard(20)]), foeActive: card(9, 25, [hit(10), guard(10)]) })

    assert.notDeepEqual(always(state, createRandom(2)), { type: 'PASS' })
    assert.deepEqual(never(state, createRandom(2)), { type: 'PASS' })
})

for (const [name, choose] of [['tacticien', chooseTacticalAction], ['stratège', chooseExpertAction]] as const) {
    test(`le bot ${name} économise au lieu de poser un bouclier inutile à sa survie`, () => {
        const action = choose(
            view({ active: card(1, 100, [guard(25, 1), hit(75, 3)]), energy: 1 }),
            createRandom(1)
        )
        assert.deepEqual(action, { type: 'PASS' })
    })

    test(`le bot ${name} dépense son énergie en bouclier quand cela sauve sa carte`, () => {
        const action = choose(
            view({
                active: card(1, 30, [guard(60, 1), hit(75, 3)]),
                foeActive: card(9, 100, [hit(50, 1), hit(50, 1)]),
                energy: 1,
            }),
            createRandom(1)
        )
        assert.deepEqual(action, { type: 'USE_ABILITY', index: 0 })
    })
}

test('le bot vétéran ne voit pas la réserve adverse et l\'imagine à partir des cartes visibles', () => {
    const state = imagineState(view({ foeActive: card(9, 100, [hit(30), guard(20)]) }))
    const foe = state.players[1]

    assert.equal(foe.reserve.length, 2)
    assert.ok(foe.reserve.every(id => id < 0))
})

test('le bot vétéran achève le combat quand il le peut', () => {
    const action = chooseVeteranAction(
        view({
            active: card(1, 100, [hit(10), hit(80, 2)]),
            foeActive: card(9, 60, [hit(10), guard(10)]),
            knockouts: 2,
        }),
        createRandom(1)
    )
    assert.deepEqual(action, { type: 'USE_ABILITY', index: 1 })
})

test('le bot vétéran anticipe la riposte et protège sa carte', () => {
    const action = chooseVeteranAction(
        view({
            active: card(1, 40, [hit(10), guard(60)]),
            foeActive: card(9, 100, [hit(50), hit(50)]),
            energy: 1,
        }),
        createRandom(1)
    )
    assert.deepEqual(action, { type: 'USE_ABILITY', index: 1 })
})

test('le bot vétéran ne modifie pas la vue qu\'il reçoit', () => {
    const state = view({ bench: [card(2, 80, [hit(20), guard(10)])] })
    const before = structuredClone(state)

    chooseVeteranAction(state, createRandom(1))

    assert.deepEqual(state, before)
})
