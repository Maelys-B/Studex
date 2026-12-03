import type { SocketStatus } from '../services/battleSocket'
import { useBattle } from '../hooks/useBattle'
import { LineupPicker } from './LineupPicker'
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
    const inBattle = battle.battle !== null && battle.battle.view.result === null

    return (
        <section className="page-shell">
            <div className="page-shell__head">
                <PageTitle>Combat</PageTitle>
            </div>

            {battle.status !== 'open' && <p>{STATUS_LABELS[battle.status]}</p>}
            {battle.error && <p role="alert">{battle.error.message}</p>}

            {inBattle
                ? (
                    <>
                        <pre>{JSON.stringify({ opponent: battle.opponentName, seq: battle.battle?.seq, turn: battle.battle?.view.turn }, null, 2)}</pre>
                        <button type="button" onClick={battle.forfeit}>Abandonner</button>
                    </>
                )
                : <LineupPicker disabled={battle.status !== 'open'} onConfirm={lineup => battle.playBot(lineup)} />}
        </section>
    )
}