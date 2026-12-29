import { gridViolations, measureCardsSteps, profileOf } from '../battle/cardBalance.js'
import { BOTS, type BotProfile } from '../battle/bots/index.js'
import { replayBattle } from '../battle/replay.js'
import { createRandom } from '../battle/random.js'
import { matchupSteps, randomSetup, score, type Steps } from '../battle/simulation.js'
import { HttpError } from '../errors/HttpError.js'
import { DECK_SIZE } from '../shared/deck.js'
import type {
    DraftCard,
    Replay,
    ReplayRequest,
    SimulationRequest,
    SimulationResult,
    SimulatorCard,
} from '../shared/simulator.js'
import type { BattleCard } from '../shared/type.js'

export function withDrafts(cards: BattleCard[], drafts: DraftCard[]): BattleCard[] {
    const lastId = Math.max(0, ...cards.map(card => card.id))

    return drafts.map((draft, index) => ({
        id: lastId + index + 1,
        name: draft.name,
        image: null,
        rarity: draft.rarity,
        maxHp: draft.hp,
        hp: draft.hp,
        abilities: draft.abilities,
    }))
}

export function toSimulatorCard(card: BattleCard): SimulatorCard {
    return {
        id: card.id,
        name: card.name,
        rarity: card.rarity,
        hp: card.maxHp,
        abilities: card.abilities,
        profile: profileOf(card),
        violations: gridViolations(card),
        image: card.image,
        number: card.id,
        descriptions: [],
    }
}

function findBot(id: string): BotProfile {
    const bot = BOTS.get(id)
    if (!bot) throw new HttpError(400, 'Bot inconnu')
    return bot
}

function selectCards(cards: BattleCard[], ids: number[]): BattleCard[] {
    return cards.filter(card => ids.includes(card.id)).sort((a, b) => a.id - b.id)
}

export type Plan = {
    totalSteps: number,
    run: () => Steps<SimulationResult>
}

export function planSimulation(cards: BattleCard[], request: SimulationRequest): Plan {
    const selected = selectCards(cards, request.cardIds)
    const drafts = withDrafts(cards, request.drafts)
    const pool = [...selected, ...drafts]
    const bot = findBot(request.bot)
    const deals = request.games / 2
    const minimum = request.kind === 'cards' ? DECK_SIZE + 1 : DECK_SIZE

    if (pool.length < minimum) throw new HttpError(400, `Il faut au moins ${minimum} cartes pour cette simulation`)

    if (request.kind === 'bots') {
        const bots = [...BOTS.values()]
        const pairs = bots.flatMap((first, index) => bots.slice(index + 1).map(second => [first, second] as const))

        return {
            totalSteps: pairs.length * deals,
            run: function* () {
                const rows = []
                for (const [first, second] of pairs) {
                    const matchup = yield* matchupSteps(first, second, pool, request.games, request.seed)
                    rows.push({
                        bot: first.name,
                        opponent: second.name,
                        wins: matchup.wins,
                        draws: matchup.draws,
                        losses: matchup.losses,
                        score: score(matchup),
                    })
                }
                return { kind: 'bots', games: request.games, rows }
            },
        }
    }

    const compare = drafts.length > 0 && selected.length > DECK_SIZE

    return {
        totalSteps: compare ? deals * 2 : deals,
        run: function* () {
            const baseline = compare
                ? yield* measureCardsSteps(selected, bot.chooseAction, request.games, request.seed)
                : []
            const scores = yield* measureCardsSteps(pool, bot.chooseAction, request.games, request.seed)
            const before = new Map(baseline.map(entry => [entry.card.id, entry.score]))

            return {
                kind: 'cards',
                games: request.games,
                rows: scores.map(entry => ({
                    card: toSimulatorCard(entry.card),
                    draft: drafts.some(draft => draft.id === entry.card.id),
                    games: entry.games,
                    score: entry.games === 0 ? null : entry.score,
                    before: before.get(entry.card.id) ?? null,
                })),
            }
        },
    }
}

export function runReplay(cards: BattleCard[], request: ReplayRequest): Replay {
    const pool = [...selectCards(cards, request.cardIds), ...withDrafts(cards, request.drafts)]
    const available = [...cards, ...withDrafts(cards, request.drafts)]
    const bots = [findBot(request.botA), findBot(request.botB)]
    const random = createRandom(request.seed)

    const [first, second] = [request.deckA, request.deckB].map((ids, side) => {
        if (ids.length !== 0 && ids.length !== DECK_SIZE) {
            throw new HttpError(400, `Un deck choisi contient ${DECK_SIZE} cartes`)
        }
        const deck = ids.length === 0 ? pool : selectCards(available, ids)
        if (deck.length < DECK_SIZE) throw new HttpError(400, `Il faut au moins ${DECK_SIZE} cartes`)
        return randomSetup(-(side + 1), deck, random)
    })

    const side = (index: number, setup: typeof first) => ({
        bot: bots[index].name,
        talent: setup.talent,
        deck: setup.cards.map(card => card.name),
    })
    const battle = replayBattle([first, second], [bots[0].chooseAction, bots[1].chooseAction], request.seed)

    return { sides: [side(0, first), side(1, second)], ...battle }
}
