import { useBattle } from '../hooks/useBattle'

export function BattlePage() {
    const battle = useBattle()

    return (
        <section className="page-shell">
            <p>Connexion: {battle.status}</p>
            <button onClick={() => battle.playBot({ active: 11, bench: [12, 13] })}>Combat contre le bot</button>
            <button onClick={battle.forfeit}>Abandonner</button>
            <pre>{JSON.stringify({ error: battle.error, opponent: battle.opponentName, seq: battle.battle?.seq, turn: battle.battle?.view.turn }, null, 2)}</pre>
        </section>
    )
}