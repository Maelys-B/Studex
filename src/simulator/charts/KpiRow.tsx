export type Kpi = { label: string, value: string, note?: string }

export default function KpiRow({ items }: { items: Kpi[] }) {
  return (
    <div className="kpis">
      {items.map(item => (
        <div key={item.label} className="kpi">
          <span className="kpi-label">{item.label}</span>
          <strong className="kpi-value">{item.value}</strong>
          {item.note && <span className="kpi-note" title={item.note}>{item.note}</span>}
        </div>
      ))}
    </div>
  )
}
