import { BOTS } from '../src/battle/bots/index.js'
import {
    duelPools,
    gridProfiles,
    gridViolations,
    measureCards,
    profileOf,
    RARITIES,
    type CardScore,
} from '../src/battle/cardBalance.js'
import { toBattleCards } from '../src/battle/setup.js'
import { prisma } from '../src/lib/prisma.js'
import { cardRepository } from '../src/repositories/card.repository.js'

const DEFAULT_GAMES = 2000
const DEFAULT_SEED = 1
const DEFAULT_BOT = 'veteran'

function percent(value: number): string {
    return `${(value * 100).toFixed(1)} %`
}

function toRow({ card, games, score }: CardScore) {
    return { Carte: card.name, Rareté: card.rarity, PV: card.maxHp, Profil: profileOf(card), Combats: games, Score: percent(score) }
}

async function main() {
    const games = Number(process.argv[2] ?? DEFAULT_GAMES)
    const seed = Number(process.argv[3] ?? DEFAULT_SEED)
    const bot = BOTS.get(process.argv[4] ?? DEFAULT_BOT)
    if (!Number.isInteger(seed) || !bot) {
        throw new Error('Usage : npm run simulate:cards -- <combats> <graine> <random|apprenti|stratege|veteran>')
    }

    const stored = await cardRepository.findBattleCards()
    const cards = toBattleCards(stored).sort((a, b) => a.id - b.id)
    if (cards.length !== stored.length) {
        throw new Error(`${stored.length - cards.length} carte(s) de combat sans PV ou sans 2 capacités`)
    }

    console.log(`${cards.length} cartes, ${games} combats par mesure, graine ${seed}, ${bot.name} des deux côtés`)

    console.log('\n1. Cartes hors de la grille')
    const outside = cards.flatMap(card => gridViolations(card).map(violation => `${card.name} (${card.rarity}) : ${violation}`))
    console.log(outside.length === 0 ? 'Aucune' : outside.join('\n'))

    console.log('\n2. Force de chaque carte (50 % = neutre)')
    console.table(measureCards(cards, bot.chooseAction, games, seed).map(toRow))

    console.log('\n3. Paquets au plafond de la grille : score de la ligne contre la colonne')
    console.table(Object.fromEntries(RARITIES.slice(1).map((rarity, index) => [
        rarity,
        Object.fromEntries(RARITIES.slice(0, index + 1).map(lower => [
            lower,
            percent(duelPools(gridProfiles(rarity), gridProfiles(lower), bot.chooseAction, games, seed)),
        ])),
    ])))

    console.log('\n4. Force de chaque combinaison de capacités au plafond rare (A = attaque, D = défense, chiffre = coût)')
    console.table(measureCards(gridProfiles('rare'), bot.chooseAction, games, seed)
        .map(({ card, score }) => ({ Profil: profileOf(card), Score: percent(score) })))
}

try {
    await main()
} finally {
    await prisma.$disconnect()
}
