import type { SocketStatus } from '../services/battleSocket'
import { useBattle } from '../hooks/useBattle'
import { LineupPicker } from './LineupPicker'
import { BattleBoard } from './BattleBoard'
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
    const current = battle.battle && battle.battle.view.result === null ? battle.battle : null

    return (
        <section className="page-shell">
            <div className="page-shell__head">
                <PageTitle>Combat</PageTitle>
            </div>

            {battle.status !== 'open' && <p>{STATUS_LABELS[battle.status]}</p>}
            {battle.error && <p role="alert">{battle.error.message}</p>}

            {current
                ? (
                    <BattleBoard
                        view={current.view}
                        opponentName={battle.opponentName ?? 'Adversaire'}
                        onAction={battle.play}
                        onForfeit={battle.forfeit}
                    />
                )
                : <LineupPicker disabled={battle.status !== 'open'} onConfirm={lineup => battle.playBot(lineup)} />}
        </section>
    )
}
