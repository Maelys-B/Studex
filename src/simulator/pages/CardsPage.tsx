import type { DraftCard, SimulatorCard } from '@shared/simulator'
import CardPicker from '../components/CardPicker'
import DraftCards from '../components/DraftCards'

type Props = {
  cards: SimulatorCard[],
  excluded: number[],
  drafts: DraftCard[],
  onExcluded: (excluded: number[]) => void,
  onDrafts: (drafts: DraftCard[]) => void
}

export default function CardsPage({ cards, excluded, drafts, onExcluded, onDrafts }: Props) {
  return (
    <>
      <h2>Cartes</h2>
      <p className="muted">La sélection et les cartes à l’essai servent aux trois simulations.</p>
      <div className="layout">
        <CardPicker cards={cards} excluded={excluded} onChange={onExcluded} />
        <aside><DraftCards drafts={drafts} onChange={onDrafts} /></aside>
      </div>
    </>
  )
}
