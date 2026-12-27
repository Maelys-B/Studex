import type { CSSProperties } from 'react'
import type { SimulatorCard } from '@shared/simulator'
import { BattleCardView } from '../../features/boosters/components/BattleCardView'
import type { Card } from '../../features/boosters/types'
import { RARITY_LABELS } from '../format'

function toGameCard(card: SimulatorCard, hp: number): Card {
  return {
    id: card.id,
    name: card.name,
    position_collection: card.number,
    image: card.image ?? undefined,
    hp,
    rarity: card.rarity,
    type: 'battle',
    attacks: card.abilities.map((ability, slot) => ({
      name: ability.name,
      kind: ability.kind,
      cost: ability.cost,
      damage: ability.value,
      description: card.descriptions[slot] ?? '',
    })),
  }
}

export default function SimCard({ card, width, hp = card.hp }: { card: SimulatorCard, width: number, hp?: number }) {
  return (
    <figure className="sim-card" style={{ '--sim-width': `${width}px` } as CSSProperties}>
      <BattleCardView card={toGameCard(card, hp)} />
      <figcaption>
        <strong>{card.name}</strong>
        <span className="muted">{RARITY_LABELS[card.rarity]} · {card.profile}</span>
        {card.violations.length > 0 && <span className="warning" title={card.violations.join(', ')}>⚠ hors grille</span>}
      </figcaption>
    </figure>
  )
}
