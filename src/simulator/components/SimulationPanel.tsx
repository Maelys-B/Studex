import { useState } from 'react'
import type { DraftCard, SimulationKind, SimulatorBot, SimulatorCard } from '@shared/simulator'
import { useSimulation } from '../useSimulation'
import CardRanking from './CardRanking'
import BotTournament from './BotTournament'

type Props = {
  kind: SimulationKind,
  bots: SimulatorBot[],
  cards: SimulatorCard[],
  cardIds: number[],
  drafts: DraftCard[]
}

export default function SimulationPanel({ kind, bots, cards, cardIds, drafts }: Props) {
  const [bot, setBot] = useState('stratege')
  const [games, setGames] = useState(kind === 'cards' ? 2000 : 1000)
  const [seed, setSeed] = useState(1)
  const { job, error, running, start, cancel } = useSimulation()

  return (
    <section className="panel">
      <div className="row">
        {kind === 'cards' && (
          <label>Bot des deux côtés
            <select value={bot} onChange={e => setBot(e.target.value)}>
              {bots.map(option => <option key={option.id} value={option.id}>{option.name}</option>)}
            </select>
          </label>
        )}
        <label>{kind === 'cards' ? 'Combats' : 'Combats par paire'}
          <input type="number" min={2} max={10000} step={2} value={games} onChange={e => setGames(Number(e.target.value))} />
        </label>
        <label>Graine
          <input type="number" min={0} value={seed} onChange={e => setSeed(Number(e.target.value))} />
        </label>
        <button
          type="button"
          className="primary"
          disabled={running}
          onClick={() => start({ kind, bot, cardIds, drafts, games, seed })}
        >
          Lancer la simulation
        </button>
        {running && <button type="button" onClick={cancel}>Annuler</button>}
      </div>

      {(kind === 'bots' || bot === 'veteran') && (
        <p className="muted">Le Vétéran réfléchit à chaque coup : la simulation peut durer plusieurs minutes.</p>
      )}
      {running && job && <progress value={job.progress} max={1} />}
      {job?.status === 'cancelled' && <p className="muted">Simulation annulée.</p>}
      {error && <p className="warning">{error}</p>}
      {job?.result?.kind === 'cards' && <CardRanking rows={job.result.rows} cards={cards} />}
      {job?.result?.kind === 'bots' && <BotTournament rows={job.result.rows} games={job.result.games} />}
    </section>
  )
}
