import type { SimulatorCard } from '@shared/simulator'
import SimCard from './SimCard'

type Props = {
  cards: SimulatorCard[],
  excluded: number[],
  onChange: (excluded: number[]) => void
}

export default function CardPicker({ cards, excluded, onChange }: Props) {
  const toggle = (id: number) =>
    onChange(excluded.includes(id) ? excluded.filter(other => other !== id) : [...excluded, id])

  return (
    <details className="panel" open>
      <summary>Cartes de la base ({cards.length - excluded.length}/{cards.length}) : clique sur une carte pour l’inclure ou l’exclure</summary>
      <div className="row">
        <button type="button" onClick={() => onChange([])}>Toutes</button>
        <button type="button" onClick={() => onChange(cards.map(card => card.id))}>Aucune</button>
      </div>
      <div className="gallery">
        {cards.map(card => (
          <label key={card.id} className={excluded.includes(card.id) ? 'choice' : 'choice choice-on'}>
            <input type="checkbox" checked={!excluded.includes(card.id)} onChange={() => toggle(card.id)} />
            <SimCard card={card} width={220} />
          </label>
        ))}
      </div>
    </details>
  )
}
