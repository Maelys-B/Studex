import type { BotRow } from '@shared/simulator'
import { margin, percent } from '../format'
import ScoreBar from './ScoreBar'

export default function BotTournament({ rows, games }: { rows: BotRow[], games: number }) {
  return (
    <>
      <p className="muted">
        Score du premier bot (victoire = 1, nul = 0,5), marge d’environ ± {percent(margin(games))}.
        Attendu pour 200 points de MMR d’écart : environ 76 % pour le plus fort.
      </p>
      <div className="table">
        <table>
          <thead>
            <tr><th>Bot</th><th>Adversaire</th><th>Victoires</th><th>Nuls</th><th>Défaites</th><th>Score</th></tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={`${row.bot}-${row.opponent}`}>
                <td>{row.bot}</td>
                <td>{row.opponent}</td>
                <td>{row.wins}</td>
                <td>{row.draws}</td>
                <td>{row.losses}</td>
                <td><ScoreBar score={row.score} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
