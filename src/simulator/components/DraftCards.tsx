import { useState, type FormEvent } from 'react'
import type { DraftCard } from '@shared/simulator'
import type { Ability, Rarity } from '@shared/type'
import { RARITY_LABELS } from '../format'

type Props = {
  drafts: DraftCard[],
  onChange: (drafts: DraftCard[]) => void
}

const EMPTY: DraftCard = {
  name: '',
  rarity: 'common',
  hp: 70,
  abilities: [
    { name: 'Capacité 1', kind: 'attack', cost: 1, value: 25 },
    { name: 'Capacité 2', kind: 'attack', cost: 2, value: 45 },
  ],
}

export default function DraftCards({ drafts, onChange }: Props) {
  const [draft, setDraft] = useState<DraftCard>(EMPTY)

  const setAbility = (slot: number, changes: Partial<Ability>) => {
    const [first, second] = draft.abilities
    setDraft({
      ...draft,
      abilities: [slot === 0 ? { ...first, ...changes } : first, slot === 1 ? { ...second, ...changes } : second],
    })
  }

  const add = (event: FormEvent) => {
    event.preventDefault()
    onChange([...drafts, draft])
    setDraft(EMPTY)
  }

  return (
    <section className="panel">
      <h2>Carte à l’essai</h2>
      <p className="muted">Testée dans la simulation, jamais enregistrée en base.</p>
      <form onSubmit={add} className="draft">
        <label>Nom
          <input required maxLength={60} value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} />
        </label>
        <label>Rareté
          <select value={draft.rarity} onChange={e => setDraft({ ...draft, rarity: e.target.value as Rarity })}>
            {Object.entries(RARITY_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label>PV
          <input type="number" min={1} max={300} value={draft.hp} onChange={e => setDraft({ ...draft, hp: Number(e.target.value) })} />
        </label>
        {draft.abilities.map((ability, slot) => (
          <fieldset key={slot}>
            <legend>Capacité {slot + 1}</legend>
            <label>Type
              <select value={ability.kind} onChange={e => setAbility(slot, { kind: e.target.value as Ability['kind'] })}>
                <option value="attack">Attaque</option>
                <option value="defense">Défense</option>
              </select>
            </label>
            <label>Coût
              <input type="number" min={1} max={3} value={ability.cost} onChange={e => setAbility(slot, { cost: Number(e.target.value) })} />
            </label>
            <label>Valeur
              <input type="number" min={0} max={300} value={ability.value} onChange={e => setAbility(slot, { value: Number(e.target.value) })} />
            </label>
          </fieldset>
        ))}
        <button type="submit" disabled={drafts.length >= 10}>Ajouter à la simulation</button>
      </form>
      <ul className="picker">
        {drafts.map((card, index) => (
          <li key={index} className="row">
            <span>{card.name} · {RARITY_LABELS[card.rarity]} · {card.hp} PV</span>
            <button type="button" onClick={() => onChange(drafts.filter((_, other) => other !== index))}>Retirer</button>
          </li>
        ))}
      </ul>
    </section>
  )
}
