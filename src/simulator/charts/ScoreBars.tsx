import type { CSSProperties } from 'react'
import { percent } from '../format'

export type ScoreItem = { key: string, label: string, score: number, margin?: number, detail?: string }

const AXIS_STEP = 0.1

export default function ScoreBars({ items }: { items: ScoreItem[] }) {
  const widest = Math.max(AXIS_STEP, ...items.map(item => Math.abs(item.score - 0.5) + (item.margin ?? 0)))
  const reach = Math.min(0.5, Math.ceil(widest / AXIS_STEP - 1e-9) * AXIS_STEP)
  const position = (score: number) => 50 + ((score - 0.5) / reach) * 50

  return (
    <div className="bars">
      {items.map(item => {
        const above = item.score >= 0.5
        const end = position(item.score)
        const neutral = item.margin !== undefined && Math.abs(item.score - 0.5) <= item.margin
        const tone = neutral ? 'bar-neutral' : above ? 'bar-above' : 'bar-below'
        const style: CSSProperties = above ? { left: '50%', width: `${end - 50}%` } : { left: `${end}%`, width: `${50 - end}%` }
        const tip = [
          `${item.label} : ${percent(item.score)}`,
          item.margin === undefined ? null : `marge ± ${percent(item.margin)}`,
          item.detail,
        ].filter(Boolean).join(' · ')

        return (
          <div key={item.key} className="bar-row" title={tip}>
            <span className="bar-label">{item.label}</span>
            <span className="bar-track">
              <span className={`bar-fill ${above ? 'bar-right' : 'bar-left'} ${tone}`} style={style} />
              {item.margin !== undefined && (
                <span
                  className="bar-margin"
                  style={{ left: `${position(item.score - item.margin)}%`, width: `${(item.margin / reach) * 100}%` }}
                />
              )}
            </span>
            <span className="bar-value">{percent(item.score)}</span>
          </div>
        )
      })}
      <div className="bar-row bar-axis" aria-hidden="true">
        <span />
        <span className="bar-ticks">
          <span>{Math.round((0.5 - reach) * 100)} %</span>
          <span>50 %</span>
          <span>{Math.round((0.5 + reach) * 100)} %</span>
        </span>
        <span />
      </div>
    </div>
  )
}
