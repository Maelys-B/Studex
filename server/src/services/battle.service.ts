import { BOTS } from '../battle/bots/index.js'
import type { BattleRecord, Participant } from '../battle/room.js'
import { buildSetup, randomDeck, randomLineup, toBattleCards } from '../battle/setup.js'
import { BattleError } from '../errors/BattleError.js'
import { cardRepository } from '../repositories/card.repository.js'
import { userRepository } from '../repositories/user.repository.js'
import type { Lineup } from '../shared/protocol.js'
import { TALENTS, type Talent } from '../shared/talent.js'
import { battleRepository } from '../repositories/battle.repository.js'
import { deckRepository } from '../repositories/deck.repository.js'
import { validateDeck, type DeckCard } from '../shared/deck.js'

const RESULTS = { 0: 'player_a', 1: 'player_b', draw: 'draw' } as const
const TALENT_LIST = Object.keys(TALENTS) as Talent[]

export const battleService = {
    async preparedBotBattle(userId: number, botId: string, lineup: Lineup): Promise<[Participant, Participant]> {
        const bot = BOTS.get(botId)
        if (!bot) throw new BattleError('UNKNOWN_BOT', 'Bot inconnu')

        const [user, studentCard, deckRows, owned, allBattleCards] = await Promise.all([
            userRepository.findUsername(userId),
            cardRepository.findByCreator(userId),
            deckRepository.findCardIds(userId),
            cardRepository.findOwnedBattleCards(userId),
            cardRepository.findBattleCards()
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

        const setup = buildSetup(userId, studentCard.talent, usable.filter(card => deckIds.includes(card.id)), lineup)
        if (typeof setup === 'string') throw new BattleError('INVALID_LINEUP', setup)

        const botDeck = randomDeck(toBattleCards(allBattleCards), Math.random)
        const botLineup = botDeck && randomLineup(botDeck, Math.random)
        const botTalent = TALENT_LIST[Math.floor(Math.random() * TALENT_LIST.length)]
        const botSetup = botDeck && botLineup && buildSetup(bot.userId, botTalent, botDeck, botLineup)
        if (!botSetup || typeof botSetup === 'string') throw new Error('Pas assez de cartes de combat pour le bot')
        
        return [
            { kind: 'human', name: user.username, setup },
            { kind: 'bot', id: bot.id, name: bot.name, setup: botSetup, chooseAction: bot.chooseAction }
        ]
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
            seed: record.seed,
            turns: record.turns,
            log: { setups: [a.setup, b.setup], actions: record.actions },
            started_at: record.startedAt,
            ended_at: record.endedAt
        })
    }
}