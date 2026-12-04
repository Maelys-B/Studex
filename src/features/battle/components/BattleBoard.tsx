import { useState } from 'react'
import type { Action, PlayerView, PublicPlayer } from '@shared/type'
import { isLegalAction } from '@shared/actions'
import { FighterCard } from './FighterCard'
import '../assets/BattleBoard.css'
import { TURN_MS } from '@shared/protocol'
import { TurnTimer } from './TurnTimer'

type BattleBoardProps = {
    view: PlayerView,
    seq: number,
    timeLeftMs: number,
    opponentName: string,
    opponentConnected: boolean,
    onAction: (action: Action) => void,
    onForfeit: () => void
}

function PlayerHeader({ name, player, reserveCount }: { name: string, player: PublicPlayer, reserveCount: number }) {
    return (
        <div className="board__header">
            <strong>{name}</strong>
            <span>Énergie : {player.energy}</span>
            {player.shield > 0 && <span>Bouclier : {player.shield}</span>}
            <span>KO : {player.knockouts}</span>
            <span>Réserve : {reserveCount}</span>
        </div>
    )
}

export function BattleBoard({ view, seq, timeLeftMs,  opponentName, opponentConnected, onAction, onForfeit }: BattleBoardProps) {
    const [selectedId, setSelectedId] = useState<number | null>(null)
    const { me, opponent, legalActions } = view
    const can = (action: Action) => isLegalAction(legalActions, action)
    const choosing = view.yourTurn && view.phase === 'choose_next'
    const selected = me.bench.find(card => card.id === selectedId) ?? null

    const act = (action: Action) => {
        setSelectedId(null)
        onAction(action)
    }

    const clickBench = (cardId: number) => {
        if (choosing) {
            act({ type: 'CHOOSE_NEXT', cardId })
            return
        }
        setSelectedId(current => (current === cardId ? null : cardId))
    }

    const status = choosing
        ? 'Ta carte active est KO : choisis sa remplaçante sur ton banc.'
        : view.yourTurn ? 'À toi de jouer !' : `Tour de ${opponentName}...`

    const forfeit = () => {
        if (window.confirm('Abandonner le combat ?')) onForfeit()
    }

    return (
        <div className="board">
            <section className="board__side" aria-label={`Côté de ${opponentName}`}>
                <PlayerHeader name={opponentName} player={opponent} reserveCount={opponent.reserveCount} />
                <div className="board__row">
                    {opponent.bench.map(card => <FighterCard key={card.id} card={card} size="small" />)}
                </div>
                <div className="board__active">
                    <FighterCard card={opponent.active} size="active" />
                </div>
            </section>

            <p className="board__status" aria-live="polite">Tour {view.turn} / {view.maxTurns} · {status}</p>

            <TurnTimer key={`${seq}-${timeLeftMs}`} timeLeftMs={timeLeftMs} totalMs={TURN_MS} />

            {!opponentConnected && (
                <p className="board__warning" role="status">
                    {opponentName} s'est déconnecté. S'il ne revient pas dans les 60 secondes, tu gagnes.
                </p>
            )}

            <section className="board__side" aria-label="Ton côté">
                <div className="board__active">
                    <FighterCard card={me.active} size="active" />
                </div>
                <div className="board__row">
                    {me.bench.map(card => (
                        <FighterCard
                            key={card.id}
                            card={card}
                            size="small"
                            selected={card.id === selectedId}
                            onClick={view.yourTurn ? () => clickBench(card.id) : undefined}
                        />
                    ))}
                </div>
                {me.reserve.length > 0 && (
                    <div className="board__row board__row--reserve">
                        {me.reserve.map(card => <FighterCard key={card.id} card={card} size="small" />)}
                    </div>
                )}
                <PlayerHeader name="Toi" player={me} reserveCount={me.reserve.length} />
            </section>

            {selected && !choosing && (
                <div className="board__options">
                    <button
                        type="button"
                        className="board__action"
                        disabled={!can({ type: 'SWITCH', from: me.active.id, to: selected.id })}
                        onClick={() => act({ type: 'SWITCH', from: me.active.id, to: selected.id })}
                    >
                        Mettre {selected.name} en active
                    </button>
                    {me.reserve.map(card => (
                        <button
                            key={card.id}
                            type="button"
                            className="board__action"
                            disabled={!can({ type: 'SWITCH', from: selected.id, to: card.id })}
                            onClick={() => act({ type: 'SWITCH', from: selected.id, to: card.id })}
                        >
                            Échanger {selected.name} avec {card.name}
                        </button>
                    ))}
                </div>
            )}

            <div className="board__actions">
                {me.active.abilities.map((ability, index) => {
                    const action: Action = { type: 'USE_ABILITY', index: index as 0 | 1 }
                    return (
                        <button
                            key={ability.name}
                            type="button"
                            className="board__action"
                            disabled={!can(action)}
                            onClick={() => act(action)}
                        >
                            {ability.name}
                            <small>
                                {ability.kind === 'attack' ? `${ability.value} dégâts` : `Bouclier ${ability.value}`} · {ability.cost} énergie
                            </small>
                        </button>
                    )
                })}
                <button
                    type="button"
                    className="board__action board__pass"
                    disabled={!can({ type: 'PASS' })}
                    onClick={() => act({ type: 'PASS' })}
                >
                    Passer le tour
                    <small>+1 énergie au prochain tour</small>
                </button>
            </div>

            <button type="button" className="board__forfeit" onClick={forfeit}>Abandonner</button>
        </div>
    )
}