import { BOTS } from '../src/battle/bots/index.js'
import { toBattleCards } from '../src/battle/setup.js'
import { playTournament, score, type Matchup } from '../src/battle/simulation.js'
import { prisma } from '../src/lib/prisma.js'
import { cardRepository } from '../src/repositories/card.repository.js'

const DEFAULT_GAMES = 4000
const DEFAULT_SEED = 1

function percent(value: number): string {
    return `${(value * 100).toFixed(1)} %`
}

function toRow(matchup: Matchup) {
    return {
        Bot: matchup.bot.name,
        Adversaire: matchup.opponent.name,
        Victoires: percent(matchup.wins / matchup.games),
        Nuls: percent(matchup.draws / matchup.games),
        Défaites: percent(matchup.losses / matchup.games),
        Score: percent(score(matchup)),
    }
}

async function loadCards() {
    const stored = await cardRepository.findBattleCards()
    const cards = toBattleCards(stored).sort((a, b) => a.id - b.id)

    if (cards.length !== stored.length) {
        throw new Error(`${stored.length - cards.length} carte(s) de combat sans PV ou sans 2 capacités`)
    }

    return cards
}

async function main() {
    const games = Number(process.argv[2] ?? DEFAULT_GAMES)
    const seed = Number(process.argv[3] ?? DEFAULT_SEED)
    if (!Number.isInteger(seed)) throw new Error('Usage : npm run simulate -- <combats par paire> <graine>')

    const cards = await loadCards()
    const matchups = playTournament([...BOTS.values()], cards, games, seed)
    const margin = 1.96 * Math.sqrt(0.25 / games)

    console.log(`${cards.length} cartes de combat, ${games} combats par paire, graine ${seed}, marge d'environ ±${percent(margin)}`)
    console.table(matchups.map(toRow))
}

try {
    await main()
} finally {
    await prisma.$disconnect()
}
