import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Replay } from '@shared/simulator'
import { BattleBoard } from '../../features/battle/components/BattleBoard'

const STEP_MS = 1800
const SPEEDS = [0.5, 1, 2]

type Props = {
  replay: Replay,
  position: number,
  onPosition: (position: number) => void,
  onClose: () => void
}

const ignore = () => {}

export default function ReplayStage({ replay, position, onPosition, onClose }: Props) {
  const [playing, setPlaying] = useState(true)
  const [speed, setSpeed] = useState(1)
  const [rewound, setRewound] = useState(false)
  const [ended, setEnded] = useState(false)
  const last = replay.steps.length
  const step = position > 0 ? replay.steps[position - 1] : null
  const [first, second] = replay.sides.map((side, index) => `J${index + 1} ${side.bot}`)
  const winner = replay.result === 'draw' ? 'Match nul' : `Victoire de ${[first, second][replay.result]}`

  const goTo = (next: number) => {
    setRewound(next < position)
    setEnded(false)
    onPosition(next)
  }

  useEffect(() => {
    if (!playing) return
    const timer = window.setTimeout(() => {
      if (position === last) {
        setPlaying(false)
        setEnded(true)
        return
      }
      setRewound(false)
      onPosition(position + 1)
    }, STEP_MS / speed)
    return () => window.clearTimeout(timer)
  }, [playing, position, last, speed, onPosition])

  const restart = () => {
    goTo(0)
    setPlaying(true)
  }

  const move = (next: number) => {
    setPlaying(false)
    goTo(next)
  }

  const controls = (
    <>
      <button type="button" className="board__action board__action--primary" onClick={position === last ? restart : () => setPlaying(!playing)}>
        {position === last ? 'Revoir' : playing ? 'Pause' : 'Lecture'}
      </button>
      <div className="replay-row">
        <button type="button" className="board__action" aria-label="Action précédente" disabled={position === 0} onClick={() => move(position - 1)}>◀</button>
        <button type="button" className="board__action" aria-label="Action suivante" disabled={position === last} onClick={() => move(position + 1)}>▶</button>
        <button type="button" className="board__action" aria-label={`Vitesse : ${speed}`} onClick={() => setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length])}>×{speed}</button>
      </div>
      <button type="button" className="board__action board__action--danger" onClick={onClose}>Fermer</button>
    </>
  )

  const overlay = ended && (
    <div className="zoom" role="dialog" aria-modal="true" aria-label={winner}>
      <div className="panel replay-end">
        <h2>{winner}</h2>
        <button type="button" className="board__action board__action--primary" onClick={restart}>Revoir le combat</button>
        <button type="button" className="board__action" onClick={onClose}>Fermer</button>
      </div>
    </div>
  )

  return createPortal(
    <BattleBoard
      view={replay.views[position]}
      seq={position}
      timeLeftMs={0}
      opponentName={second}
      opponentIsBot
      opponentCard={null}
      opponentConnected
      onAction={ignore}
      onForfeit={ignore}
      events={step && !rewound ? step.events : []}
      spectator={{
        name: first,
        status: step ? `J${step.player + 1} : ${step.lines.join(' → ')}` : `${first} commence`,
        controls,
        overlay,
      }}
    />,
    document.body,
  )
}
