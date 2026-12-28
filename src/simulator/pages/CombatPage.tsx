import { useState } from 'react'
import { useLocation } from 'react-router'
import { DECK_SIZE } from '@shared/deck'
import type { DraftCard, Replay, SimulatorBot, SimulatorCard } from '@shared/simulator'
import { simulatorApi } from '../api'
import { filterCards, NO_FILTER } from '../cardFilter'
import ChartCard from '../charts/ChartCard'
import KpiRow from '../charts/KpiRow'
import LineChart from '../charts/LineChart'
import Board from '../components/Board'
import ReplayStage from '../components/ReplayStage'
import CardFilters from '../components/CardFilters'
import { Selection } from '../components/RunBar'
import SimCard from '../components/SimCard'

type Props = {
  bots: SimulatorBot[],
  cards: SimulatorCard[],
  cardIds: number[],
  total: number,
  drafts: DraftCard[]
}

type SideProps = {
  title: string,
  bots: SimulatorBot[],
  cards: SimulatorCard[],
  bot: string,
  deck: number[],
  onBot: (bot: string) => void,
  onDeck: (deck: number[]) => void
}

function SideSettings({ title, bots, cards, bot, deck, onBot, onDeck }: SideProps) {
  const [filter, setFilter] = useState(NO_FILTER)
  const shown = filterCards(cards, filter)

  const toggle = (id: number) =>
    onDeck(deck.includes(id) ? deck.filter(other => other !== id) : [...deck, id])

  return (
    <div className="side">
      <label>{title}
        <select value={bot} onChange={e => onBot(e.target.value)}>
          {bots.map(option => <option key={option.id} value={option.id}>{option.name}</option>)}
        </select>
      </label>
      <details>
        <summary>{deck.length === 0 ? 'Deck au hasard' : `Deck choisi : ${deck.length}/${DECK_SIZE}`}</summary>
        <CardFilters filter={filter} shown={shown.length} total={cards.length} onChange={setFilter} />
        <div className="gallery">
          {shown.map(card => (
            <label key={card.id} className={deck.includes(card.id) ? 'choice choice-on' : 'choice'}>
              <input
                type="checkbox"
                checked={deck.includes(card.id)}
                disabled={!deck.includes(card.id) && deck.length >= DECK_SIZE}
                onChange={() => toggle(card.id)}
              />
              <SimCard card={card} width={170} />
            </label>
          ))}
        </div>
      </details>
    </div>
  )
}

export default function CombatPage({ bots, cards, cardIds, total, drafts }: Props) {
  const [botA, setBotA] = useState('veteran')
  const [botB, setBotB] = useState('stratege')
  const [deckA, setDeckA] = useState<number[]>([])
  const [deckB, setDeckB] = useState<number[]>([])
  const [seed, setSeed] = useState(1)
  const [replay, setReplay] = useState<Replay | null>(null)
  const [position, setPosition] = useState(0)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [watching, setWatching] = useState(false)
  const { pathname } = useLocation()

  async function play() {
    setError('')
    setLoading(true)
    try {
      setReplay(await simulatorApi.replay({ botA, botB, deckA, deckB, cardIds, drafts, seed }))
      setPosition(0)
    } catch (err) {
      setReplay(null)
      setError(err instanceof Error ? err.message : 'Erreur')
    } finally {
      setLoading(false)
    }
  }

  const step = replay && position > 0 ? replay.steps[position - 1] : null
  const fighters = replay && (step ? step.fighters : replay.start)
  const history = replay ? [replay.start, ...replay.steps.map(entry => entry.fighters)] : []
  const series = (key: 'totalHp' | 'energy' | 'knockouts') => (replay?.sides ?? []).map((side, index) => ({
    label: `J${index + 1} ${side.bot}`,
    color: index === 0 ? '#338ced' : '#e76624',
    values: history.map(entry => entry[index][key]),
  }))
  const winner = replay && (replay.result === 'draw' ? 'Match nul' : `Joueur ${replay.result + 1}`)

  return (
    <>
      <h2>Combat pas à pas</h2>
      <p className="muted">Un seul combat, action par action. Le joueur 1 commence.</p>
      <Selection included={cardIds.length} total={total} drafts={drafts.length} />
      <div className="toolbar">
        <div className="row row-top">
          <SideSettings title="Joueur 1 (commence)" bots={bots} cards={cards} bot={botA} deck={deckA} onBot={setBotA} onDeck={setDeckA} />
          <SideSettings title="Joueur 2" bots={bots} cards={cards} bot={botB} deck={deckB} onBot={setBotB} onDeck={setDeckB} />
          <label>Graine
            <input type="number" min={0} value={seed} onChange={e => setSeed(Number(e.target.value))} />
          </label>
          <button type="button" className="primary" disabled={loading} onClick={play}>Jouer le combat</button>
        </div>
        {error && <p className="warning">{error}</p>}
      </div>

      {!replay || !fighters ? <p className="empty">Lance un combat pour voir son déroulement.</p> : (
        <>
          <KpiRow items={[
            { label: 'Vainqueur', value: winner ?? '', note: replay.result === 'draw' ? '' : replay.sides[replay.result].bot },
            { label: 'Tours', value: String(replay.steps[replay.steps.length - 1].turn) },
            { label: 'Actions', value: String(replay.steps.length) },
            { label: 'KO réussis', value: history[history.length - 1].map(side => side.knockouts).join(' - '), note: 'joueur 1 - joueur 2' },
            { label: 'PV restants', value: history[history.length - 1].map(side => side.totalHp).join(' - '), note: 'joueur 1 - joueur 2' },
          ]} />

          <div className="player">
            <button type="button" className="primary" onClick={() => { setPosition(0); setWatching(true) }}>Voir le combat</button>
            <button type="button" disabled={position === 0} onClick={() => setPosition(position - 1)}>◀ Précédent</button>
            <input type="range" aria-label="Action affichée" min={0} max={replay.steps.length} value={position} onChange={e => setPosition(Number(e.target.value))} />
            <button type="button" disabled={position === replay.steps.length} onClick={() => setPosition(position + 1)}>Suivant ▶</button>
            <span className="muted">Action {position}/{replay.steps.length}{step && ` · tour ${step.turn}`}</span>
          </div>

          {watching && pathname === '/combat' && (
            <ReplayStage replay={replay} position={position} onPosition={setPosition} onClose={() => setWatching(false)} />
          )}

          <div className="charts charts-three">
            <ChartCard title="PV restants" subtitle="Somme des 5 cartes.">
              <LineChart series={series('totalHp')} position={position} onPosition={setPosition} />
            </ChartCard>
            <ChartCard title="Énergie" subtitle="Disponible après chaque action.">
              <LineChart series={series('energy')} position={position} onPosition={setPosition} />
            </ChartCard>
            <ChartCard title="KO réussis" subtitle="Le premier à 3 gagne.">
              <LineChart series={series('knockouts')} position={position} onPosition={setPosition} />
            </ChartCard>
          </div>

          <div className="charts">
            <ChartCard title="Plateau">
              <div className="boards">
                {replay.sides.map((side, index) => (
                  <Board key={index} title={`Joueur ${index + 1} : ${side.bot} (${side.talent})`} fighter={fighters[index]} cards={cards} playing={step?.player === index} />
                ))}
              </div>
            </ChartCard>
            <ChartCard title="Journal">
              <ol className="log">
                {replay.steps.map((entry, index) => (
                  <li key={index} className={index === position - 1 ? 'log-current' : undefined}>
                    <button type="button" onClick={() => setPosition(index + 1)}>
                      Tour {entry.turn} · J{entry.player + 1} : {entry.lines.join(' → ')}
                    </button>
                  </li>
                ))}
              </ol>
            </ChartCard>
          </div>
        </>
      )}
    </>
  )
}
