import { useState } from 'react'
import type { SocketStatus } from '../services/battleSocket'
import { useBattle } from '../hooks/useBattle'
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

export function BattlePage() {
    const battle = useBattle()
    const [dismissedId, setDismissedId] = useState<string | null>(null)
    const snapshot = battle.battle
    const opponentName = battle.opponentName ?? 'Adversaire'
    const opponentIsBot = battle.opponentIsBot

    const playing = snapshot && snapshot.view.result === null ? snapshot : null
    const finished = snapshot && snapshot.view.result !== null && snapshot.battleId !== dismissedId ? snapshot : null

    return (
        <section className="page-shell">
            <div className="page-shell__head">
                <PageTitle>Combat</PageTitle>
            </div>

            {battle.status !== 'open' && <p>{STATUS_LABELS[battle.status]}</p>}
            {battle.error && <p role="alert">{battle.error.message}</p>}

            {playing && (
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
            )}

            {finished && (
                <BattleResult
                    view={finished.view}
                    events={battle.events}
                    opponentName={opponentName}
                    opponentIsBot={opponentIsBot}
                    onReplay={() => setDismissedId(finished.battleId)}
                />
            )}

            {!playing && !finished && (
                <LineupPicker disabled={battle.status !== 'open'} onConfirm={(lineup, botId) => battle.playBot(lineup, botId)} />
            )}
        </section>
    )
}