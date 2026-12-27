import type { CardRow, SimulatorCard } from '@shared/simulator'
import { margin, percent } from '../format'
import ScoreBar from './ScoreBar'
import SimCard from './SimCard'

export default function CardRanking({ rows, cards }: { rows: CardRow[], cards: SimulatorCard[] }) {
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
              <th>#</th><th>Carte</th><th>Score</th>
              {compare && <th>Sans brouillon</th>}
              <th>Combats</th><th>Marge</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ card, draft, games, score, before }, index) => (
              <tr key={card.id}>
                <td>{index + 1}</td>
                <td>
                  <SimCard card={cards.find(entry => entry.id === card.id) ?? card} width={180} />
                  {draft && <span className="tag">essai</span>}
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
