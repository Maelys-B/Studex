import { NO_FILTER, type CardFilter } from '../cardFilter'
import { RARITY_LABELS } from '../format'

type Props = {
  filter: CardFilter,
  shown: number,
  total: number,
  onChange: (filter: CardFilter) => void
}

export default function CardFilters({ filter, shown, total, onChange }: Props) {
  const set = (changes: Partial<CardFilter>) => onChange({ ...filter, ...changes })

  return (
    <div className="row filters">
      <label>Recherche
        <input
          type="search"
          placeholder="Nom de carte ou de capacité"
          value={filter.search}
          onChange={e => set({ search: e.target.value })}
        />
      </label>
      <label>Rareté
        <select value={filter.rarity} onChange={e => set({ rarity: e.target.value as CardFilter['rarity'] })}>
          <option value="all">Toutes</option>
          {Object.entries(RARITY_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <label>Défense
        <select value={filter.defense} onChange={e => set({ defense: e.target.value as CardFilter['defense'] })}>
          <option value="all">Peu importe</option>
          <option value="with">Avec défense</option>
          <option value="without">Attaques seules</option>
        </select>
      </label>
      <label>Coût d’une capacité
        <select value={filter.cost} onChange={e => set({ cost: e.target.value as CardFilter['cost'] })}>
          <option value="all">Peu importe</option>
          <option value="1">1</option>
          <option value="2">2</option>
          <option value="3">3</option>
        </select>
      </label>
      <label className="inline">
        <input type="checkbox" checked={filter.outsideGrid} onChange={e => set({ outsideGrid: e.target.checked })} />
        Hors grille
      </label>
      <button type="button" onClick={() => onChange(NO_FILTER)}>Effacer</button>
      <span className="muted">{shown}/{total} affichées</span>
    </div>
  )
}
