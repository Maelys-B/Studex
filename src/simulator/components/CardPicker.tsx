import { useState } from 'react'
import type { SimulatorCard } from '@shared/simulator'
import { filterCards, NO_FILTER } from '../cardFilter'
import CardFilters from './CardFilters'
import SimCard from './SimCard'

type Props = {
  cards: SimulatorCard[],
  excluded: number[],
  onChange: (excluded: number[]) => void
}

export default function CardPicker({ cards, excluded, onChange }: Props) {
  const [filter, setFilter] = useState(NO_FILTER)
  const shown = filterCards(cards, filter)
  const shownIds = shown.map(card => card.id)

  const toggle = (id: number) =>
    onChange(excluded.includes(id) ? excluded.filter(other => other !== id) : [...excluded, id])

  return (
    <details className="panel" open>
      <summary>Cartes de la base ({cards.length - excluded.length}/{cards.length}) : clique sur une carte pour l’inclure ou l’exclure</summary>
      <div className="row">
        <button type="button" onClick={() => onChange(excluded.filter(id => !shownIds.includes(id)))}>
          Inclure les cartes affichées
        </button>
        <button type="button" onClick={() => onChange([...new Set([...excluded, ...shownIds])])}>
          Exclure les cartes affichées
        </button>
      </div>
      <CardFilters filter={filter} shown={shown.length} total={cards.length} onChange={setFilter} />
      <div className="gallery">
        {shown.map(card => (
          <label key={card.id} className={excluded.includes(card.id) ? 'choice' : 'choice choice-on'}>
            <input type="checkbox" checked={!excluded.includes(card.id)} onChange={() => toggle(card.id)} />
            <SimCard card={card} width={220} />
          </label>
        ))}
      </div>
    </details>
  )
}
