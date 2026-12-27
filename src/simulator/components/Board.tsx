import type { ReplayFighter, SimulatorCard } from '@shared/simulator'
import SimCard from './SimCard'

type Props = {
  title: string,
  fighter: ReplayFighter,
  playing: boolean,
  cards: SimulatorCard[]
}

export default function Board({ title, fighter, playing, cards }: Props) {
  const find = (name: string) => cards.find(card => card.name === name || card.name === `${name} (essai)`)
  const active = find(fighter.active.name)

  return (
    <div className={playing ? 'board board-playing' : 'board'}>
      <h3>{title}</h3>
      <p>KO réussis : {fighter.knockouts} · Énergie : {fighter.energy} · Bouclier : {fighter.shield}</p>
      {active && <SimCard card={active} width={220} hp={fighter.active.hp} />}
      <p><strong>{fighter.active.name}</strong> {fighter.active.hp}/{fighter.active.maxHp} PV</p>
      <progress value={fighter.active.hp} max={fighter.active.maxHp} />
      <ul>
        {fighter.bench.map((card, index) => (
          <li key={index} className="muted">{card.name} {card.hp}/{card.maxHp} PV</li>
        ))}
      </ul>
    </div>
  )
}
