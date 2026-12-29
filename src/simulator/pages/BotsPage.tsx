import { useState } from 'react'
import type { BotRow, DraftCard, SimulatorBot } from '@shared/simulator'
import ChartCard from '../charts/ChartCard'
import KpiRow from '../charts/KpiRow'
import ScoreBars from '../charts/ScoreBars'
import { RunBar, Selection } from '../components/RunBar'
import { margin, percent } from '../format'
import { botRanking, duelScore, ladder } from '../stats'
import type { Simulation } from '../useSimulation'

type Props = {
  simulation: Simulation,
  busy: boolean,
  bots: SimulatorBot[],
  cardIds: number[],
  total: number,
  drafts: DraftCard[]
}

function cellColor(score: number): string {
  const strength = Math.round(Math.min(1, Math.abs(score - 0.5) * 2) * 85)
  return `color-mix(in srgb, ${score >= 0.5 ? '#3987e5' : '#e66767'} ${strength}%, #383f57)`
}

function Results({ rows, bots, games }: { rows: BotRow[], bots: SimulatorBot[], games: number }) {
  const ranking = botRanking(rows, bots)
  const steps = ladder(rows, bots)
  const ordered = steps.every(step => step.measured > 0.5)
  const closest = [...steps].sort((a, b) => a.measured - b.measured)[0]

  return (
    <>
      <KpiRow items={[
        { label: 'Meilleur bot', value: percent(ranking[0].score), note: ranking[0].bot.name },
        { label: 'Plus faible', value: percent(ranking[ranking.length - 1].score), note: ranking[ranking.length - 1].bot.name },
        { label: 'Paliers ordonnés', value: ordered ? 'Oui' : 'Non', note: 'chaque niveau bat le précédent' },
        ...(closest ? [{ label: 'Écart le plus serré', value: percent(closest.measured), note: `${closest.bot.name} contre ${closest.lower.name}` }] : []),
        { label: 'Marge', value: `± ${percent(margin(games))}`, note: `${games} combats par paire` },
      ]} />

      <div className="charts">
        <ChartCard title="Score moyen de chaque bot" subtitle="Moyenne de ses duels contre les trois autres.">
          <ScoreBars items={ranking.map(({ bot, score }) => ({ key: bot.id, label: bot.name, score }))} />
        </ChartCard>
        <ChartCard title="Mesuré contre attendu" subtitle="Score d’un niveau face à celui juste en dessous.">
          <ul className="legend">
            <li><span className="swatch" style={{ background: '#338ced' }} />Mesuré</li>
            <li><span className="swatch" style={{ background: '#e76624' }} />Attendu d’après le MMR</li>
          </ul>
          {steps.map(step => (
            <div key={step.bot.id} className="compare">
              <span>{step.bot.name} contre {step.lower.name}</span>
              {[{ value: step.measured, color: '#338ced' }, { value: step.expected, color: '#e76624' }].map(bar => (
                <div key={bar.color} className="compare-row">
                  <span className="compare-track"><span style={{ width: `${bar.value * 100}%`, background: bar.color }} /></span>
                  <span className="bar-value">{percent(bar.value)}</span>
                </div>
              ))}
            </div>
          ))}
        </ChartCard>
        <ChartCard title="Duels" subtitle="Score du bot de la ligne contre celui de la colonne. Bleu : il gagne, rouge : il perd." wide>
          <div className="table">
            <table className="matrix">
              <thead><tr><th />{bots.map(bot => <th key={bot.id}>{bot.name}</th>)}</tr></thead>
              <tbody>
                {bots.map(bot => (
                  <tr key={bot.id}>
                    <th>{bot.name}</th>
                    {bots.map(other => {
                      const score = duelScore(rows, bot.name, other.name)
                      return score === null
                        ? <td key={other.id} className="muted">—</td>
                        : <td key={other.id} style={{ background: cellColor(score) }}>{percent(score)}</td>
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ChartCard>
        <ChartCard title="Détail des duels" wide>
          <div className="table">
            <table>
              <thead><tr><th>Bot</th><th>Adversaire</th><th>Victoires</th><th>Nuls</th><th>Défaites</th><th>Score</th></tr></thead>
              <tbody>
                {rows.map(row => (
                  <tr key={`${row.bot}-${row.opponent}`}>
                    <td>{row.bot}</td><td>{row.opponent}</td><td>{row.wins}</td><td>{row.draws}</td><td>{row.losses}</td><td>{percent(row.score)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ChartCard>
      </div>
    </>
  )
}

export default function BotsPage({ simulation, busy, bots, cardIds, total, drafts }: Props) {
  const [games, setGames] = useState(1000)
  const [seed, setSeed] = useState(1)
  const { job, request } = simulation
  const result = job?.result?.kind === 'bots' ? job.result : null

  return (
    <>
      <h2>Tournoi des bots</h2>
      <p className="muted">Chaque bot affronte les autres. Victoire = 1, nul = 0,5.</p>
      <Selection included={cardIds.length} total={total} drafts={drafts.length} />
      <RunBar simulation={simulation} busy={busy} onStart={() => simulation.start({ kind: 'bots', bot: 'stratege', cardIds, drafts, games, seed })}>
        <label>Combats par paire
          <input type="number" min={2} max={10000} step={2} value={games} onChange={e => setGames(Number(e.target.value))} />
        </label>
        <label>Graine
          <input type="number" min={0} value={seed} onChange={e => setSeed(Number(e.target.value))} />
        </label>
      </RunBar>
      {result && request ? (
        <>
          <p className="muted">Résultat : {result.games} combats par paire, graine {request.seed}</p>
          <Results rows={result.rows} bots={bots} games={result.games} />
        </>
      ) : <p className="empty">Lance un tournoi pour voir les graphiques. Le Vétéran rend le calcul long (plusieurs minutes).</p>}
    </>
  )
}
