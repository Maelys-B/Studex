import type { BotRow, CardRow, SimulatorBot } from '@shared/simulator'
import type { Rarity } from '@shared/type'
import { RARITY_LABELS, margin } from './format'

export type Verdict = 'above' | 'neutral' | 'below'

export type ScoredRow = CardRow & { score: number }

export function scoredRows(rows: CardRow[]): ScoredRow[] {
  return rows.filter((row): row is ScoredRow => row.score !== null)
}

export function verdict(row: ScoredRow): Verdict {
  if (Math.abs(row.score - 0.5) <= margin(row.games)) return 'neutral'
  return row.score > 0.5 ? 'above' : 'below'
}

export function average(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

export function scoreByRarity(rows: ScoredRow[]): { label: string, score: number, count: number }[] {
  return (Object.keys(RARITY_LABELS) as Rarity[]).flatMap(rarity => {
    const scores = rows.filter(row => row.card.rarity === rarity).map(row => row.score)
    return scores.length === 0 ? [] : [{ label: RARITY_LABELS[rarity], score: average(scores), count: scores.length }]
  })
}

export function expectedScore(mmr: number, opponentMmr: number): number {
  return 1 / (1 + 10 ** ((opponentMmr - mmr) / 400))
}

export function duelScore(rows: BotRow[], bot: string, opponent: string): number | null {
  const direct = rows.find(row => row.bot === bot && row.opponent === opponent)
  if (direct) return direct.score
  const reverse = rows.find(row => row.bot === opponent && row.opponent === bot)
  return reverse ? 1 - reverse.score : null
}

export function botRanking(rows: BotRow[], bots: SimulatorBot[]): { bot: SimulatorBot, score: number }[] {
  return bots
    .map(bot => ({
      bot,
      score: average(bots.flatMap(other => duelScore(rows, bot.name, other.name) ?? [])),
    }))
    .sort((a, b) => b.score - a.score)
}

export function ladder(rows: BotRow[], bots: SimulatorBot[]) {
  const ordered = [...bots].sort((a, b) => b.mmr - a.mmr)

  return ordered.slice(0, -1).flatMap((bot, index) => {
    const lower = ordered[index + 1]
    const measured = duelScore(rows, bot.name, lower.name)
    return measured === null ? [] : [{ bot, lower, measured, expected: expectedScore(bot.mmr, lower.mmr) }]
  })
}
