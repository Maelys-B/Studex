import type { ReplayFighter } from '@shared/simulator'

export default function Board({ title, fighter, playing }: { title: string, fighter: ReplayFighter, playing: boolean }) {
  return (
    <div className={playing ? 'board board-playing' : 'board'}>
      <h3>{title}</h3>
      <p>KO réussis : {fighter.knockouts} · Énergie : {fighter.energy} · Bouclier : {fighter.shield}</p>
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
