import type { CardRow } from '@shared/simulator'
import { margin, percent, RARITY_LABELS } from '../format'
import ScoreBar from './ScoreBar'

export default function CardRanking({ rows }: { rows: CardRow[] }) {
  const compare = rows.some(row => row.before !== null)

  return (
    <>
      <p className="muted">
        Score des decks qui contiennent la carte (même restée en réserve) face aux decks qui ne l’ont pas.
        Au-dessus de 50 % : la carte aide à gagner.
      </p>
      <div className="table">
        <table>
          <thead>
            <tr>
              <th>#</th><th>Carte</th><th>Rareté</th><th>PV</th><th>Capacités</th><th>Score</th>
              {compare && <th>Sans brouillon</th>}
              <th>Combats</th><th>Marge</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ card, draft, games, score, before }, index) => (
              <tr key={card.id}>
                <td>{index + 1}</td>
                <td>
                  {card.name} {draft && <span className="tag">essai</span>}
                  {card.violations.length > 0 && <div className="warning">⚠ {card.violations.join(', ')}</div>}
                </td>
                <td>{RARITY_LABELS[card.rarity]}</td>
                <td>{card.hp}</td>
                <td>
                  {card.abilities.map((ability, slot) => (
                    <div key={slot}>
                      {ability.kind === 'attack' ? 'Attaque' : 'Défense'} {ability.value} (coût {ability.cost})
                    </div>
                  ))}
                </td>
                <td><ScoreBar score={score} /></td>
                {compare && <td>{before === null ? '—' : percent(before)}</td>}
                <td>{games}</td>
                <td>{games === 0 ? '—' : `± ${percent(margin(games))}`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
