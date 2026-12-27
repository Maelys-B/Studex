import { useEffect, useState } from 'react'
import type { DraftCard, SimulatorCard, SimulatorCatalog } from '@shared/simulator'
import { simulatorApi } from './api'
import CardPicker from './components/CardPicker'
import DraftCards from './components/DraftCards'
import ReplayPanel from './components/ReplayPanel'
import SimulationPanel from './components/SimulationPanel'

const TABS = [
  { id: 'cards', label: 'Classement des cartes' },
  { id: 'bots', label: 'Tournoi des bots' },
  { id: 'replay', label: 'Combat pas à pas' },
] as const

type Tab = typeof TABS[number]['id']

export default function SimulatorApp() {
  const [catalog, setCatalog] = useState<SimulatorCatalog | null>(null)
  const [excluded, setExcluded] = useState<number[]>([])
  const [drafts, setDrafts] = useState<DraftCard[]>([])
  const [tab, setTab] = useState<Tab>('cards')
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    simulatorApi.catalog()
      .then(loaded => {
        setCatalog(loaded)
        setError('')
      })
      .catch((err: Error) => setError(err.message))
  }, [version])

  const cards: SimulatorCard[] = catalog?.cards ?? []
  const cardIds = cards.map(card => card.id).filter(id => !excluded.includes(id))

  const lastId = Math.max(0, ...cards.map(card => card.id))
  const allCards: SimulatorCard[] = [
    ...cards,
    ...drafts.map((draft, index) => ({
      id: lastId + index + 1,
      name: `${draft.name} (essai)`,
      rarity: draft.rarity,
      hp: draft.hp,
      abilities: draft.abilities,
      profile: 'carte à l’essai',
      violations: [],
      image: null,
      number: lastId + index + 1,
      descriptions: [],
    })),
  ]

  return (
    <main className="simulator">
      <header className="row">
        <h1>Simulateur d’équilibrage</h1>
        <button type="button" onClick={() => setVersion(version + 1)}>Recharger les cartes</button>
      </header>
      {error && <p className="warning">{error}</p>}
      {catalog && catalog.ignored.length > 0 && (
        <p className="warning">Cartes ignorées (sans PV ou sans 2 capacités) : {catalog.ignored.join(', ')}</p>
      )}

      {catalog && (
        <>
        <div className="layout">
          <aside>
            <DraftCards drafts={drafts} onChange={setDrafts} />
          </aside>
          <div className="content">
            <nav className="row">
              {TABS.map(option => (
                <button
                  key={option.id}
                  type="button"
                  className={tab === option.id ? 'primary' : undefined}
                  onClick={() => setTab(option.id)}
                >
                  {option.label}
                </button>
              ))}
            </nav>
            <div hidden={tab !== 'cards'}>
              <SimulationPanel kind="cards" cards={allCards} bots={catalog.bots} cardIds={cardIds} drafts={drafts} />
            </div>
            <div hidden={tab !== 'bots'}>
              <SimulationPanel kind="bots" cards={allCards} bots={catalog.bots} cardIds={cardIds} drafts={drafts} />
            </div>
            <div hidden={tab !== 'replay'}>
              <ReplayPanel
                key={JSON.stringify(drafts)}
                bots={catalog.bots}
                cards={allCards} cardIds={cardIds} drafts={drafts} />
            </div>
          </div>
        </div>
        <CardPicker cards={cards} excluded={excluded} onChange={setExcluded} />
        </>
      )}
    </main>
  )
}
