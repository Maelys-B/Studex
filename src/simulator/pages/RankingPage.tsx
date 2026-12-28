import { useState } from 'react'
import type { CardRow, DraftCard, SimulatorBot, SimulatorCard } from '@shared/simulator'
import { filterCards, NO_FILTER } from '../cardFilter'
import ChartCard from '../charts/ChartCard'
import Donut from '../charts/Donut'
import KpiRow from '../charts/KpiRow'
import ScoreBars from '../charts/ScoreBars'
import CardFilters from '../components/CardFilters'
import { RunBar, Selection } from '../components/RunBar'
import SimCard from '../components/SimCard'
import { margin, percent, RARITY_LABELS } from '../format'
import { scoredRows, scoreByRarity, verdict } from '../stats'
import type { Simulation } from '../useSimulation'

const VERDICTS = {
  above: { label: 'Au-dessus de 50 %', color: '#3987e5' },
  neutral: { label: 'Dans la marge', color: '#8b93ab' },
  below: { label: 'En dessous de 50 %', color: '#e66767' },
}

type Props = {
  simulation: Simulation,
  busy: boolean,
  bots: SimulatorBot[],
  cards: SimulatorCard[],
  cardIds: number[],
  total: number,
  drafts: DraftCard[]
}

function Results({ rows, cards, settings }: { rows: CardRow[], cards: SimulatorCard[], settings: string }) {
  const [filter, setFilter] = useState(NO_FILTER)

  const displayed = rows.map(row => {
    const known = row.draft ? undefined : cards.find(card => card.id === row.card.id)
    return known ? { ...row, card: { ...row.card, number: known.number, descriptions: known.descriptions, image: known.image } } : row
  })
  const kept = new Set(filterCards(displayed.map(row => row.card), filter).map(card => card.id))
  const shown = displayed.filter(row => kept.has(row.card.id))
  const scored = scoredRows(shown)
  const best = scored[0]
  const worst = scored[scored.length - 1]
  const compared = scored.filter(row => row.before !== null)

  return (
    <>
      <p className="muted">{settings}</p>
      <CardFilters filter={filter} shown={shown.length} total={rows.length} onChange={setFilter} />

      {scored.length === 0 ? <p className="empty">Aucune carte ne correspond à ces filtres.</p> : (
        <>
          <KpiRow items={[
            { label: 'Cartes affichées', value: String(shown.length), note: `sur ${rows.length}` },
            { label: 'Plus forte', value: percent(best.score), note: best.card.name },
            { label: 'Plus faible', value: percent(worst.score), note: worst.card.name },
            { label: 'Écart', value: `${((best.score - worst.score) * 100).toFixed(1)} pts`, note: 'entre la plus forte et la plus faible' },
            { label: 'Hors marge', value: String(scored.filter(row => verdict(row) !== 'neutral').length), note: 'cartes vraiment au-dessus ou en dessous' },
          ]} />

          <div className="charts">
            <ChartCard title="Force de chaque carte" subtitle="50 % = neutre. Le trait fin montre la marge d’erreur. En gris : dans la marge, pas de différence prouvée." wide>
              <ScoreBars items={scored.map(row => ({
                key: String(row.card.id),
                label: row.card.name,
                score: row.score,
                margin: margin(row.games),
                detail: `${row.games} combats`,
              }))} />
            </ChartCard>
            <ChartCard title="Score moyen par rareté">
              <ScoreBars items={scoreByRarity(scored).map(entry => ({
                key: entry.label,
                label: `${entry.label} (${entry.count})`,
                score: entry.score,
              }))} />
            </ChartCard>
            <ChartCard title="Répartition des cartes">
              <Donut
                caption="cartes"
                slices={Object.entries(VERDICTS).map(([key, style]) => ({ ...style, value: scored.filter(row => verdict(row) === key).length }))}
              />
            </ChartCard>
            {compared.length > 0 && (
              <ChartCard title="Effet des cartes à l’essai" subtitle="Variation du score des cartes existantes, en points." wide>
                <div className="table">
                  <table>
                    <thead><tr><th>Carte</th><th>Sans essai</th><th>Avec essai</th><th>Variation</th></tr></thead>
                    <tbody>
                      {compared.map(row => (
                        <tr key={row.card.id}>
                          <td>{row.card.name}</td>
                          <td>{percent(row.before ?? 0)}</td>
                          <td>{percent(row.score)}</td>
                          <td>{((row.score - (row.before ?? 0)) * 100).toFixed(1)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </ChartCard>
            )}
            <ChartCard title="Détail des cartes" wide>
              <div className="table">
                <table>
                  <thead><tr><th>#</th><th>Carte</th><th>Rareté</th><th>PV</th><th>Score</th><th>Combats</th><th>Marge</th></tr></thead>
                  <tbody>
                    {shown.map(({ card, draft, score, games }, index) => (
                      <tr key={card.id}>
                        <td>{index + 1}</td>
                        <td><SimCard card={card} width={84} />{draft && <span className="tag">essai</span>}</td>
                        <td>{RARITY_LABELS[card.rarity]}</td>
                        <td>{card.hp}</td>
                        <td>{score === null ? '—' : percent(score)}</td>
                        <td>{games}</td>
                        <td>{games === 0 ? '—' : `± ${percent(margin(games))}`}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </ChartCard>
          </div>
        </>
      )}
    </>
  )
}

export default function RankingPage({ simulation, busy, bots, cards, cardIds, total, drafts }: Props) {
  const [bot, setBot] = useState('stratege')
  const [games, setGames] = useState(2000)
  const [seed, setSeed] = useState(1)
  const { job, request } = simulation
  const result = job?.result?.kind === 'cards' ? job.result : null
  const botName = bots.find(option => option.id === request?.bot)?.name

  return (
    <>
      <h2>Classement des cartes</h2>
      <p className="muted">Score des decks qui contiennent la carte (même restée en réserve) face à ceux qui ne l’ont pas.</p>
      <Selection included={cardIds.length} total={total} drafts={drafts.length} />
      <RunBar simulation={simulation} busy={busy} onStart={() => simulation.start({ kind: 'cards', bot, cardIds, drafts, games, seed })}>
        <label>Bot des deux côtés
          <select value={bot} onChange={e => setBot(e.target.value)}>
            {bots.map(option => <option key={option.id} value={option.id}>{option.name}</option>)}
          </select>
        </label>
        <label>Combats
          <input type="number" min={2} max={10000} step={2} value={games} onChange={e => setGames(Number(e.target.value))} />
        </label>
        <label>Graine
          <input type="number" min={0} value={seed} onChange={e => setSeed(Number(e.target.value))} />
        </label>
      </RunBar>
      {result && request
        ? <Results rows={result.rows} cards={cards} settings={`Résultat : ${botName}, ${result.games} combats, graine ${request.seed}`} />
        : <p className="empty">Lance une simulation pour voir les graphiques. Avec le Vétéran, compte plusieurs minutes.</p>}
    </>
  )
}
