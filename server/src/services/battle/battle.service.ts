import { BOTS, botForMmr } from '../../battle/bots/index.js'
import type { BattleRecord } from '../../battle/room.js'
import { isNormalFinish } from './battleRecordLogic.js'
import { randomDeck, toBattleCards, type Fighter } from '../../battle/setup.js'
import { BattleError } from '../../errors/BattleError.js'
import { cardRepository } from '../../repositories/card.repository.js'
import { userRepository } from '../../repositories/user.repository.js'
import { TALENTS, type Talent } from '../../shared/talent.js'
import { battleRepository } from '../../repositories/battle.repository.js'
import { deckRepository } from '../../repositories/deck.repository.js'
import { validateDeck, type DeckCard } from '../../shared/deck.js'
import { prisma, isUniqueViolation } from '../../lib/prisma.js'
import { activeBattleRepository } from '../../repositories/activeBattle.repository.js'
import { parseActiveBattle, toInterruptedBattle, type ActiveBattle } from './interruptedBattleLogic.js'
import { nextMmr } from './mmrLogic.js'
import type { StudentCardView } from '../../shared/protocol.js'

const RESULTS = { 0: 'player_a', 1: 'player_b', draw: 'draw' } as const
const TALENT_LIST = Object.keys(TALENTS) as Talent[]

export type LoadedPlayer = {
    fighter: Fighter,
    mmr: number
}

function toCardView(card: {
    id: number,
    name: string,
    subtitle: string | null,
    color: string | null,
    avatar: unknown,
    rarity: StudentCardView['rarity'],
    status: string
}): StudentCardView | null {
    if (card.status !== 'approved') return null

    return {
        id: card.id,
        name: card.name,
        subtitle: card.subtitle ?? '',
        color: card.color ?? '',
        avatar: card.avatar as StudentCardView['avatar'],
        rarity: card.rarity,
    }
}

async function applyMmr(winnerId: number, loserId: number) {
    await prisma.$transaction(async tx => {
        const [winner, loser] = await Promise.all([
            userRepository.findRating(tx, winnerId),
            userRepository.findRating(tx, loserId),
        ])
        if (!winner || !loser) return

        await Promise.all([
            userRepository.updateRating(tx, winnerId, nextMmr(winner.mmr, loser.mmr, true, winner.ranked_battles)),
            userRepository.updateRating(tx, loserId, nextMmr(loser.mmr, winner.mmr, false, loser.ranked_battles)),
        ])
    })
}

export const battleService = {
    async loadPlayer(userId: number): Promise<LoadedPlayer> {
        const [user, studentCard, deckRows, owned] = await Promise.all([
            userRepository.findForBattle(userId),
            cardRepository.findByCreator(userId),
            deckRepository.findCardIds(userId),
            cardRepository.findOwnedBattleCards(userId),
        ])

        if (!user) throw new BattleError('UNAUTHORIZED', 'Veuillez vous reconnecter')
        if (!studentCard?.talent || studentCard.status === 'rejected') {
            throw new BattleError('NOT_READY', 'Crée ta carte étudiante et choisis un talent pour combattre')
        }

        const usable = toBattleCards(owned)
        const deckIds = deckRows.map(row => row.card_id)
        const owns: DeckCard[] = usable.map(card => ({ id: card.id, type: 'battle' }))

        const deckError = validateDeck(deckIds, owns)
        if (deckError) throw new BattleError('NOT_READY', deckError)

        return {
            fighter: {
                kind: 'human',
                userId,
                name: user.username,
                card: toCardView(studentCard),
                talent: studentCard.talent,
                deck: usable.filter(card => deckIds.includes(card.id)),
            },
            mmr: user.mmr,
        }
    },

    async loadBot(botId: string): Promise<Fighter> {
        const bot = BOTS.get(botId)
        if (!bot) throw new BattleError('UNKNOWN_BOT', 'Bot inconnu')

        const deck = randomDeck(toBattleCards(await cardRepository.findBattleCards()), Math.random)
        if (!deck) throw new Error('Pas assez de cartes de combat pour le bot')

        return {
            kind: 'bot',
            id: bot.id,
            userId: bot.userId,
            name: bot.name,
            talent: TALENT_LIST[Math.floor(Math.random() * TALENT_LIST.length)],
            deck,
            chooseAction: bot.chooseAction,
        }
    },

    loadBotForMmr(mmr: number): Promise<Fighter> {
        return battleService.loadBot(botForMmr(mmr).id)
    },

    async saveBattle(record: BattleRecord) {
        const [a, b] = record.players
        const bot = record.players.find(player => player.kind === 'bot')

        await battleRepository.create({
            id: record.id,
            player_a_id: a.kind === 'human' ? a.setup.userId : null,
            player_b_id: b.kind === 'human' ? b.setup.userId : null,
            bot_id: bot?.kind === 'bot' ? bot.id : null,
            result: RESULTS[record.result],
            ranked: record.ranked,
            normal_finish: isNormalFinish(record.players, record.actions),
            seed: record.seed,
            turns: record.turns,
            log: { setups: [a.setup, b.setup], actions: record.actions },
            started_at: record.startedAt,
            ended_at: record.endedAt
        })

        if (!record.ranked || record.result === 'draw') return

        const winner = record.players[record.result]
        const loser = record.players[record.result === 0 ? 1 : 0]
        if (winner.kind !== 'human' || loser.kind !== 'human') return

        await applyMmr(winner.setup.userId, loser.setup.userId)
    },

    async trackBattle(entry: ActiveBattle) {
        await activeBattleRepository.add(entry)
    },

    async untrackBattle(id: string) {
        await activeBattleRepository.remove(id)
    },

    async closeInterruptedBattles() {
        const endedAt = new Date()
        let closed = 0

        for (const raw of await activeBattleRepository.findAll()) {
            const entry = parseActiveBattle(raw)
            if (!entry) continue
            try {
                await battleRepository.create(toInterruptedBattle(entry, endedAt))
                closed++
            } catch (err) {
                if (!isUniqueViolation(err)) throw err
            }
        }

        await activeBattleRepository.clear()
        if (closed > 0) console.log(`${closed} combat(s) interrompu(s) enregistré(s) en nul`)
    },
}
