import { percent } from '../format'

export default function ScoreBar({ score }: { score: number | null }) {
  if (score === null) return <span className="muted">—</span>

  const width = `${Math.min(Math.abs(score - 0.5), 0.5) * 100}%`
  const above = score >= 0.5

  return (
    <span className="score" title={`${percent(score)} (50 % = neutre)`}>
      <span className="score-track">
        <span className={above ? 'score-fill score-above' : 'score-fill score-below'} style={{ width }} />
      </span>
      <span className="score-value">{percent(score)}</span>
    </span>
  )
}
