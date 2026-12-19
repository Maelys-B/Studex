import { useEffect, useState } from 'react'
import type { Lineup } from '@shared/protocol'
import type { MatchInfo } from '../services/battleReducer'
import { LineupPicker } from './LineupPicker'
import '../assets/MatchSetup.css'

const TICK_MS = 500

type MatchSetupProps = {
    match: MatchInfo,
    lineupSet: boolean,
    disabled: boolean,
    onConfirm: (lineup: Lineup) => void
}

export function MatchSetup({ match, lineupSet, disabled, onConfirm }: MatchSetupProps) {
    const [leftMs, setLeftMs] = useState(match.timeLeftMs)

    useEffect(() => {
        const endsAt = Date.now() + match.timeLeftMs
        const timer = setInterval(() => setLeftMs(Math.max(0, endsAt - Date.now())), TICK_MS)
        return () => clearInterval(timer)
    }, [match.matchId, match.timeLeftMs])

    const seconds = Math.ceil(leftMs / 1000)

    return (
        <div className="match-setup">
            <p className="match-setup__head">
                <span className="match-setup__label">Adversaire</span>
                <span className="match-setup__name">{match.opponentName}</span>
                {match.opponentIsBot && <span className="match-setup__bot">Bot</span>}
                <span className="match-setup__timer">{seconds} s</span>
            </p>

            {lineupSet ? (
                <div className="match-setup__waiting" role="status" aria-live="polite">
                    <span className="match-setup__radar" aria-hidden="true" />
                    <p className="match-setup__title">Tes cartes sont posées</p>
                    <p className="match-setup__hint">
                        {match.opponentName} place les siennes. Le combat démarre dès qu'il a fini.
                    </p>
                </div>
            ) : (
                <>
                    <LineupPicker disabled={disabled} onConfirm={onConfirm} />
                    <p className="match-setup__hint">
                        Sans choix de ta part, le serveur posera des cartes à ta place à la fin du compte à rebours.
                    </p>
                </>
            )}
        </div>
    )
}
