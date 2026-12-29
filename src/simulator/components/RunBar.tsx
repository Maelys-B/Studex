import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { Simulation } from '../useSimulation'

export function Selection({ included, total, drafts }: { included: number, total: number, drafts: number }) {
  return (
    <p className="selection muted">
      {included}/{total} cartes incluses{drafts > 0 && `, ${drafts} à l’essai`} · <Link to="/cartes">Modifier</Link>
    </p>
  )
}

type Props = {
  simulation: Simulation,
  busy: boolean,
  onStart: () => void,
  children: ReactNode
}

export function RunBar({ simulation, busy, onStart, children }: Props) {
  const { job, error, running, cancel } = simulation

  return (
    <div className="toolbar">
      <div className="row">
        {children}
        <button type="button" className="primary" disabled={busy} onClick={onStart}>Lancer la simulation</button>
        {running && <button type="button" onClick={cancel}>Annuler</button>}
      </div>
      {running && job && (
        <div className="progress">
          <progress value={job.progress} max={1} />
          <span>{Math.round(job.progress * 100)} %</span>
        </div>
      )}
      {busy && !running && <p className="muted">Une autre simulation est en cours.</p>}
      {job?.status === 'cancelled' && <p className="muted">Simulation annulée.</p>}
      {error && <p className="warning">{error}</p>}
    </div>
  )
}
