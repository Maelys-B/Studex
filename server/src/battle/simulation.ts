import { DECK_SIZE } from '../shared/deck.js'
import { TALENTS, type Talent } from '../shared/talent.js'
import type { BattleCard, PlayerIndex, PlayerSetup } from '../shared/type.js'
import { applyAction, createBattle, getPlayerView } from './engine.js'
import { createRandom } from './random.js'
import type { ChooseAction } from './room.js'
import { buildSetup, randomDeck, randomLineup } from './setup.js'

const TALENT_LIST = Object.keys(TALENTS) as Talent[]
const MAX_SEED = 2 ** 31
const FIRST_PLAYER: PlayerIndex = 0

export type SimulatedBot = {
    id: string,
    name: string,
    chooseAction: ChooseAction
}

export type Matchup = {
    bot: SimulatedBot,
    opponent: SimulatedBot,
    games: number,
    wins: number,
    draws: number,
    losses: number
}

export function playBattle(
    setups: [PlayerSetup, PlayerSetup],
    choosers: [ChooseAction, ChooseAction],
    seed: number
): PlayerIndex | 'draw' {
    const random = createRandom(seed)
    let state = createBattle(setups, FIRST_PLAYER)

    while (state.result === null) {
        const player = state.current
        const action = choosers[player](getPlayerView(state, player), random)
        state = applyAction(state, player, action).state
    }

    return state.result
}

export function randomSetup(userId: number, cards: BattleCard[], random: () => number): PlayerSetup {
    const deck = randomDeck(cards, random)
    const lineup = deck && randomLineup(deck, random)
    if (!deck || !lineup) throw new Error(`Il faut au moins ${DECK_SIZE} cartes de combat`)

    const talent = TALENT_LIST[Math.floor(random() * TALENT_LIST.length)]
    const setup = buildSetup(userId, talent, deck, lineup)
    if (typeof setup === 'string') throw new Error(setup)

    return setup
}

export type Steps<T> = Generator<void, T>

export function drain<T>(steps: Steps<T>): T {
    let step = steps.next()
    while (!step.done) step = steps.next()
    return step.value
}

export function* matchupSteps(
    bot: SimulatedBot,
    opponent: SimulatedBot,
    cards: BattleCard[],
    games: number,
    seed: number
): Steps<Matchup> {
    if (!Number.isInteger(games) || games < 2 || games % 2 !== 0) {
        throw new Error('Le nombre de combats doit être un entier pair')
    }

    const random = createRandom(seed)
    const matchup: Matchup = { bot, opponent, games, wins: 0, draws: 0, losses: 0 }

    for (let deal = 0; deal < games / 2; deal++) {
        const setups: [PlayerSetup, PlayerSetup] = [randomSetup(-1, cards, random), randomSetup(-2, cards, random)]
        const battleSeed = Math.floor(random() * MAX_SEED)

        for (const botSide of [0, 1] as const) {
            const choosers: [ChooseAction, ChooseAction] = botSide === 0
                ? [bot.chooseAction, opponent.chooseAction]
                : [opponent.chooseAction, bot.chooseAction]
            const result = playBattle(setups, choosers, battleSeed)

            if (result === 'draw') matchup.draws++
            else if (result === botSide) matchup.wins++
            else matchup.losses++
        }
        yield
    }

    return matchup
}

export function playMatchup(
    bot: SimulatedBot,
    opponent: SimulatedBot,
    cards: BattleCard[],
    games: number,
    seed: number
): Matchup {
    return drain(matchupSteps(bot, opponent, cards, games, seed))
}

export function playTournament(bots: SimulatedBot[], cards: BattleCard[], games: number, seed: number): Matchup[] {
    return bots.flatMap((bot, index) =>
        bots.slice(index + 1).map(opponent => playMatchup(bot, opponent, cards, games, seed))
    )
}

export function score(matchup: Matchup): number {
    return (matchup.wins + matchup.draws / 2) / matchup.games
}
