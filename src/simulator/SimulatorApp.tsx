import { useEffect, useState } from 'react'
import { HashRouter, Navigate, NavLink, useLocation } from 'react-router'
import type { DraftCard, SimulatorCard, SimulatorCatalog } from '@shared/simulator'
import { simulatorApi } from './api'
import BotsPage from './pages/BotsPage'
import CardsPage from './pages/CardsPage'
import CombatPage from './pages/CombatPage'
import RankingPage from './pages/RankingPage'
import { useSimulation } from './useSimulation'

const PAGES = [
  { path: '/classement', label: 'Classement des cartes' },
  { path: '/bots', label: 'Tournoi des bots' },
  { path: '/combat', label: 'Combat pas à pas' },
  { path: '/cartes', label: 'Cartes' },
]

function Shell() {
  const { pathname } = useLocation()
  const [catalog, setCatalog] = useState<SimulatorCatalog | null>(null)
  const [excluded, setExcluded] = useState<number[]>([])
  const [drafts, setDrafts] = useState<DraftCard[]>([])
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)
  const ranking = useSimulation()
  const tournament = useSimulation()

  useEffect(() => {
    simulatorApi.catalog()
      .then(loaded => {
        setCatalog(loaded)
        setError('')
      })
      .catch((err: Error) => setError(err.message))
  }, [version])

  if (!PAGES.some(page => page.path === pathname)) return <Navigate to="/classement" replace />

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
  const busy = ranking.running || tournament.running
  const running: Record<string, boolean> = { '/classement': ranking.running, '/bots': tournament.running }

  return (
    <div className="shell">
      <header className="topbar">
        <h1>Simulateur d’équilibrage</h1>
        <nav>
          {PAGES.map(page => (
            <NavLink key={page.path} to={page.path}>
              {page.label}
              {running[page.path] && <span className="running">en cours</span>}
            </NavLink>
          ))}
        </nav>
        <button type="button" onClick={() => setVersion(version + 1)}>Recharger les cartes</button>
      </header>

      <main className="simulator">
        {error && <p className="warning">{error}</p>}
        {catalog && catalog.ignored.length > 0 && (
          <p className="warning">Cartes ignorées (sans PV ou sans 2 capacités) : {catalog.ignored.join(', ')}</p>
        )}
        {!catalog ? !error && <p className="empty">Chargement des cartes…</p> : (
          <>
            <div hidden={pathname !== '/classement'}>
              <RankingPage simulation={ranking} busy={busy} bots={catalog.bots} cards={allCards} cardIds={cardIds} total={cards.length} drafts={drafts} />
            </div>
            <div hidden={pathname !== '/bots'}>
              <BotsPage simulation={tournament} busy={busy} bots={catalog.bots} cardIds={cardIds} total={cards.length} drafts={drafts} />
            </div>
            <div hidden={pathname !== '/combat'}>
              <CombatPage key={JSON.stringify(drafts)} bots={catalog.bots} cards={allCards} cardIds={cardIds} total={cards.length} drafts={drafts} />
            </div>
            <div hidden={pathname !== '/cartes'}>
              <CardsPage cards={cards} excluded={excluded} drafts={drafts} onExcluded={setExcluded} onDrafts={setDrafts} />
            </div>
          </>
        )}
      </main>
    </div>
  )
}

export default function SimulatorApp() {
  return (
    <HashRouter>
      <Shell />
    </HashRouter>
  )
}
