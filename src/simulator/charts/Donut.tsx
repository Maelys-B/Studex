export type Slice = { label: string, value: number, color: string }

const RADIUS = 60
const LENGTH = 2 * Math.PI * RADIUS
const GAP = 2

export default function Donut({ slices, caption }: { slices: Slice[], caption: string }) {
  const total = slices.reduce((sum, slice) => sum + slice.value, 0)
  const visible = slices.filter(slice => slice.value > 0)

  return (
    <div className="donut">
      <svg viewBox="0 0 160 160" role="img" aria-label={slices.map(s => `${s.label} : ${s.value}`).join(', ')}>
        {visible.map((slice, index) => {
          const before = visible.slice(0, index).reduce((sum, other) => sum + other.value, 0)
          const length = (slice.value / total) * LENGTH
          return (
            <circle
              key={slice.label}
              cx="80"
              cy="80"
              r={RADIUS}
              fill="none"
              stroke={slice.color}
              strokeWidth="24"
              strokeDasharray={`${Math.max(0, length - (visible.length > 1 ? GAP : 0))} ${LENGTH}`}
              strokeDashoffset={-(before / total) * LENGTH}
              transform="rotate(-90 80 80)"
            >
              <title>{`${slice.label} : ${slice.value}`}</title>
            </circle>
          )
        })}
        <text x="80" y="78" className="donut-total">{total}</text>
        <text x="80" y="96" className="donut-caption">{caption}</text>
      </svg>
      <ul className="legend legend-column">
        {slices.map(slice => (
          <li key={slice.label}><span className="swatch" style={{ background: slice.color }} />{slice.label} : {slice.value}</li>
        ))}
      </ul>
    </div>
  )
}
