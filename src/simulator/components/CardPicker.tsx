import type { SimulatorCard } from '@shared/simulator'
import { RARITY_LABELS } from '../format'

type Props = {
  cards: SimulatorCard[],
  excluded: number[],
  onChange: (excluded: number[]) => void
}

export default function CardPicker({ cards, excluded, onChange }: Props) {
  const toggle = (id: number) =>
    onChange(excluded.includes(id) ? excluded.filter(other => other !== id) : [...excluded, id])

  return (
    <section className="panel">
      <h2>Cartes de la base ({cards.length - excluded.length}/{cards.length})</h2>
      <div className="row">
        <button type="button" onClick={() => onChange([])}>Toutes</button>
        <button type="button" onClick={() => onChange(cards.map(card => card.id))}>Aucune</button>
      </div>
      <ul className="picker">
        {cards.map(card => (
          <li key={card.id}>
            <label>
              <input type="checkbox" checked={!excluded.includes(card.id)} onChange={() => toggle(card.id)} />
              <span>{card.name}</span>
              <span className="muted">{RARITY_LABELS[card.rarity]} · {card.hp} PV · {card.profile}</span>
              {card.violations.length > 0 && (
                <span className="warning" title={card.violations.join(', ')}>⚠ hors grille</span>
              )}
            </label>
          </li>
        ))}
      </ul>
    </section>
  )
}
