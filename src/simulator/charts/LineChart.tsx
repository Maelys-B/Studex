export type Series = { label: string, color: string, values: number[] }

const WIDTH = 420
const HEIGHT = 190
const LEFT = 36
const RIGHT = 10
const TOP = 10
const BOTTOM = 22

type Props = { series: Series[], position: number, onPosition: (position: number) => void }

export default function LineChart({ series, position, onPosition }: Props) {
  const count = series[0].values.length
  const max = Math.max(1, ...series.flatMap(line => line.values))
  const x = (index: number) => LEFT + (index / Math.max(1, count - 1)) * (WIDTH - LEFT - RIGHT)
  const y = (value: number) => TOP + (1 - value / max) * (HEIGHT - TOP - BOTTOM)
  const ticks = [...new Set([0, Math.round(max / 2), max])]

  return (
    <>
      <ul className="legend">
        {series.map(line => (
          <li key={line.label}>
            <span className="swatch" style={{ background: line.color }} />
            {line.label} : <strong>{line.values[position]}</strong>
          </li>
        ))}
      </ul>
      <svg
        className="line-chart"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        onClick={event => {
          const box = event.currentTarget.getBoundingClientRect()
          const at = ((event.clientX - box.left) / box.width) * WIDTH
          const index = Math.round(((at - LEFT) / (WIDTH - LEFT - RIGHT)) * (count - 1))
          onPosition(Math.min(count - 1, Math.max(0, index)))
        }}
      >
        {ticks.map(tick => (
          <g key={tick}>
            <line x1={LEFT} x2={WIDTH - RIGHT} y1={y(tick)} y2={y(tick)} className="grid-line" />
            <text x={LEFT - 6} y={y(tick) + 4} className="axis-text" textAnchor="end">{tick}</text>
          </g>
        ))}
        <text x={LEFT} y={HEIGHT - 6} className="axis-text">action 0</text>
        <text x={WIDTH - RIGHT} y={HEIGHT - 6} className="axis-text" textAnchor="end">action {count - 1}</text>
        <line x1={x(position)} x2={x(position)} y1={TOP} y2={HEIGHT - BOTTOM} className="cursor-line" />
        {series.map(line => (
          <g key={line.label}>
            <polyline points={line.values.map((value, index) => `${x(index)},${y(value)}`).join(' ')} fill="none" stroke={line.color} strokeWidth="2" strokeLinejoin="round" />
            <circle cx={x(position)} cy={y(line.values[position])} r="4" fill={line.color} className="marker" />
          </g>
        ))}
      </svg>
    </>
  )
}
