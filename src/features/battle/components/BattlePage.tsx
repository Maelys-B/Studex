import { useEffect, useState } from 'react'
import type { Lineup } from '@shared/protocol'
import type { SocketStatus } from '../services/battleSocket'
import { useBattle } from '../hooks/useBattle'
import { BotSelect } from './BotSelect'
import { BattleStage } from './BattleStage'
import { CoinToss } from './CoinToss'
import { LineupPicker } from './LineupPicker'
import { BattleBoard } from './BattleBoard'
import { BattleResult } from './BattleResult'
import { PageTitle } from '../../ui/components/PageTitle'

const STATUS_LABELS: Record<SocketStatus, string> = {
    connecting: 'Connexion au serveur de combat...',
    open: '',
    closed: 'Déconnecté du serveur de combat.',
    replaced: 'Le jeu est ouvert dans un autre onglet.',
    unauthorized: 'Ta session a expiré, reconnecte-toi.'
}

const ZOOM_MS = 1500

/* Doit rester sous `introMs` du serveur (5000 ms) : c'est lui qui retient le
   premier tour pendant que les cartes se posent et que la pièce tourne. */
const INTRO_MS = 4700

type Setup =
    | { step: 'bot' }
    | { step: 'zoom', botId: string }
    | { step: 'cards', botId: string }
    | { step: 'placing', botId: string }

export function BattlePage() {
    const battle = useBattle()
    const [dismissedId, setDismissedId] = useState<string | null>(null)
    const [setup, setSetup] = useState<Setup>({ step: 'bot' })
    const [introDone, setIntroDone] = useState(false)
    const snapshot = battle.battle
    const opponentName = battle.opponentName ?? 'Adversaire'
    const opponentIsBot = battle.opponentIsBot

    useEffect(() => {
        if (setup.step !== 'zoom') return
        const timer = setTimeout(
            () => setSetup(current => (current.step === 'zoom' ? { step: 'cards', botId: current.botId } : current)),
            ZOOM_MS
        )
        return () => clearTimeout(timer)
    }, [setup])

    const playing = snapshot && snapshot.view.result === null ? snapshot : null
    const finished = snapshot && snapshot.view.result !== null && snapshot.battleId !== dismissedId ? snapshot : null
    const intro = playing !== null && setup.step === 'placing' && !introDone

    useEffect(() => {
        if (!intro) return
        const timer = setTimeout(() => setIntroDone(true), INTRO_MS)
        return () => clearTimeout(timer)
    }, [intro])

    const startOver = () => {
        setSetup({ step: 'bot' })
        setIntroDone(false)
    }

    const confirmLineup = (lineup: Lineup) => {
        if (setup.step !== 'cards') return
        battle.playBot(lineup, setup.botId)
        setSetup({ step: 'placing', botId: setup.botId })
    }

    if (playing) {
        return (
            <>
                <BattleBoard
                    view={playing.view}
                    seq={playing.seq}
                    timeLeftMs={playing.timeLeftMs}
                    opponentName={opponentName}
                    opponentIsBot={opponentIsBot}
                    opponentConnected={battle.opponentConnected}
                    onAction={battle.play}
                    onForfeit={battle.forfeit}
                    events={battle.events}
                />
                {intro && <CoinToss youStart={playing.view.yourTurn} opponentName={opponentName} />}
            </>
        )
    }

    if (finished) {
        return (
            <BattleResult
                view={finished.view}
                events={battle.events}
                opponentName={opponentName}
                opponentIsBot={opponentIsBot}
                onReplay={() => {
                    setDismissedId(finished.battleId)
                    startOver()
                }}
            />
        )
    }

    if (setup.step !== 'bot') {
        const picking = setup.step !== 'zoom'

        return (
            <BattleStage phase={picking ? 'cards' : 'zoom'}>
                <div className="stage__veil" />

                {picking && (
                    <div className="stage__picker">
                        <LineupPicker
                            disabled={battle.status !== 'open' || setup.step === 'placing'}
                            onConfirm={confirmLineup}
                        />
                        {battle.error && <p className="stage__error" role="alert">{battle.error.message}</p>}
                        <button type="button" className="stage__back" onClick={startOver}>
                            Changer de bot
                        </button>
                    </div>
                )}
            </BattleStage>
        )
    }

    return (
        <section className="page-shell">
            <div className="page-shell__head">
                <PageTitle>Combat</PageTitle>
            </div>

            {battle.status !== 'open' && <p>{STATUS_LABELS[battle.status]}</p>}
            {battle.error && <p role="alert">{battle.error.message}</p>}

            <BotSelect
                disabled={battle.status !== 'open'}
                onPlay={botId => setSetup({ step: 'zoom', botId })}
            />
        </section>
    )
}
