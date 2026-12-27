import { useEffect, useRef, useState } from 'react'
import type { SocketStatus } from '../services/battleSocket'
import { useBattleApi } from '../hooks/battleContext'
import { OpponentSelect } from './OpponentSelect'
import { QueueWait } from './QueueWait'
import { MatchSetup } from './MatchSetup'
import { BattleStage } from './BattleStage'
import { CoinToss } from './CoinToss'
import { BattleBoard } from './BattleBoard'
import { BattleResult } from './BattleResult'
import { PageTitle } from '../../ui/components/PageTitle'
import { Link } from 'react-router'
import { INTRO_MS } from '@shared/protocol'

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

export function BattlePage() {
    const battle = useBattleApi()
    const [zoomedId, setZoomedId] = useState<string | null>(null)
    const [introId, setIntroId] = useState<string | null>(null)
    const armed = useRef(false)

    const snapshot = battle.battle
    const match = battle.match
    const dismissResult = battle.dismissResult
    const matchId = match?.matchId
    const opponentName = battle.opponentName ?? 'Adversaire'

    useEffect(() => {
        if (!matchId) return
        armed.current = true
        const timer = setTimeout(() => setZoomedId(matchId), ZOOM_MS)
        return () => clearTimeout(timer)
    }, [matchId])

    const zoomDone = matchId !== undefined && zoomedId === matchId

    const battleId = snapshot?.battleId
    useEffect(() => {
        if (!battleId || !armed.current) return
        armed.current = false
        setIntroId(battleId)
        const timer = setTimeout(() => setIntroId(null), INTRO_MS)
        return () => clearTimeout(timer)
    }, [battleId])

    useEffect(() => dismissResult, [dismissResult])

    const playing = snapshot && snapshot.view.result === null ? snapshot : null
    const finished = snapshot && snapshot.view.result !== null ? snapshot : null

    if (playing) {
        return (
            <>
                <BattleBoard
                    view={playing.view}
                    seq={playing.seq}
                    timeLeftMs={playing.timeLeftMs}
                    opponentName={opponentName}
                    opponentIsBot={battle.opponentIsBot}
                    opponentCard={battle.opponentCard}
                    opponentConnected={battle.opponentConnected}
                    onAction={battle.play}
                    onForfeit={battle.forfeit}
                    events={battle.events}
                />
                {introId === playing.battleId && (
                    <CoinToss youStart={playing.view.yourTurn} opponentName={opponentName} />
                )}
            </>
        )
    }

    if (finished) {
        return (
            <BattleResult
                view={finished.view}
                events={battle.events}
                opponentName={opponentName}
                opponentIsBot={battle.opponentIsBot}
                opponentCard={battle.opponentCard}
                onReplay={dismissResult}
            />
        )
    }

    if (match) {
        return (
            <BattleStage phase={zoomDone ? 'cards' : 'zoom'}>
                <div className="stage__veil" />

                {zoomDone && (
                    <div className="stage__picker">
                        <MatchSetup
                            match={match}
                            lineupSet={battle.lineupSet}
                            disabled={battle.status !== 'open'}
                            onConfirm={battle.setLineup}
                        />
                        {battle.error && <p className="stage__error" role="alert">{battle.error.message}</p>}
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
            {battle.notice && <p role="status">{battle.notice}</p>}
            {battle.error && <p role="alert">{battle.error.message}</p>}

            {battle.queueing ? (
                <QueueWait onCancel={battle.leaveQueue} />
            ) : (
                <>
                    <OpponentSelect
                        disabled={battle.status !== 'open'}
                        onPlay={opponent => (opponent.kind === 'queue' ? battle.joinQueue() : battle.playBot(opponent.botId))}
                    />
                    <p className="page-hint">
                        Envie d'affronter quelqu'un que tu connais ? Défie un ami depuis la page{' '}
                        <Link to="/friends">Amis</Link> : le combat est amical et ne compte pas au classement.
                    </p>
                </>
            )}
        </section>
    )
}
