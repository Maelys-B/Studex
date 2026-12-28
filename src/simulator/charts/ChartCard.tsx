import type { ReactNode } from 'react'

type Props = { title: string, subtitle?: string, wide?: boolean, children: ReactNode }

export default function ChartCard({ title, subtitle, wide, children }: Props) {
  return (
    <section className={wide ? 'chart chart-wide' : 'chart'}>
      <h3>{title}</h3>
      {subtitle && <p className="muted chart-subtitle">{subtitle}</p>}
      {children}
    </section>
  )
}
