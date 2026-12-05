import { useEffect, useState } from 'react'
import type { Action, BattleCard, PlayerView, PublicPlayer } from '@shared/type'
import { isLegalAction } from '@shared/actions'
import { FighterCard } from './FighterCard'
import '../assets/BattleBoard.css'
import { TURN_MS } from '@shared/protocol'
import { TurnTimer } from './TurnTimer'
import { StudentBadge } from './StudentBadge'
import { fetchMyCard, type MyCard } from '../../creation-card/services/cardApi'

type BattleBoardProps = {
    view: PlayerView,
    seq: number,
    timeLeftMs: number,
    opponentName: string,
    opponentConnected: boolean,
    onAction: (action: Action) => void,
    onForfeit: () => void
}

type Place = 'my-active' | 'my-bench' | 'my-reserve' | 'opponent'

function PlayerHeader({ name, player, reserveCount, card }: { name: string, player: PublicPlayer, reserveCount: number, card?: MyCard | null }) {
    return (
        <div className="board__header">
            <StudentBadge name={name} talent={player.talent} card={card} />
            <span>Énergie : {player.energy}</span>
            <span>KO : {player.knockouts}</span>
            <span>Réserve : {reserveCount}</span>
        </div>
    )
}

export function BattleBoard({ view, seq, timeLeftMs, opponentName, opponentConnected, onAction, onForfeit }: BattleBoardProps) {
    const [inspected, setInspected] = useState<{ id: number, place: Place } | null>(null)
    const [myCard, setMyCard] = useState<MyCard | null>(null)
    const { me, opponent, legalActions } = view
    const can = (action: Action) => isLegalAction(legalActions, action)
    const choosing = view.yourTurn && view.phase === 'choose_next'

    const cardsByPlace: Record<Place, BattleCard[]> = {
        'my-active': [me.active],
        'my-bench': me.bench,
        'my-reserve': me.reserve,
        'opponent': [opponent.active, ...opponent.bench]
    }
    const card = inspected ? cardsByPlace[inspected.place].find(item => item.id === inspected.id) ?? null : null

    useEffect(() => {
        let active = true
        fetchMyCard()
            .then(result => {
                if (active) setMyCard(result)
            })
            .catch(() => {})
        return () => {
            active = false
        }
    }, [])

    useEffect(() => {
        if (!inspected) return
        const close = (event: KeyboardEvent) => {
            if (event.key === 'Escape') setInspected(null)
        }
        window.addEventListener('keydown', close)
        return () => window.removeEventListener('keydown', close)
    }, [inspected])

    const act = (action: Action) => {
        setInspected(null)
        onAction(action)
    }

    const open = (id: number, place: Place) => {
        if (choosing && place === 'my-bench') {
            act({ type: 'CHOOSE_NEXT', cardId: id })
            return
        }
        setInspected({ id, place })
    }

    const status = choosing
        ? 'Ta carte active est KO : choisis sa remplaçante sur ton banc.'
        : view.yourTurn ? 'À toi de jouer !' : `Tour de ${opponentName}...`

    const forfeit = () => {
        if (window.confirm('Abandonner le combat ?')) onForfeit()
    }

    return (
        <div className="board">
            <section className="board__side board__side--opponent" aria-label={`Côté de ${opponentName}`}>
                <PlayerHeader name={opponentName} player={opponent} reserveCount={opponent.reserveCount} />
                <div className="board__row">
                    {opponent.bench.map(item => (
                        <FighterCard key={item.id} card={item} size="small" onClick={() => open(item.id, 'opponent')} />
                    ))}
                </div>
                <div className="board__active">
                    <FighterCard card={opponent.active} size="active" shield={opponent.shield} onClick={() => open(opponent.active.id, 'opponent')} />
                </div>
            </section>

            <div className="board__middle">
                <p className="board__status" aria-live="polite">Tour {view.turn} / {view.maxTurns} · {status}</p>
                <TurnTimer key={`${seq}-${timeLeftMs}`} timeLeftMs={timeLeftMs} totalMs={TURN_MS} />
                {!opponentConnected && (
                    <p className="board__warning" role="status">
                        {opponentName} s'est déconnecté. S'il ne revient pas dans les 60 secondes, tu gagnes.
                    </p>
                )}
            </div>

            <section className="board__side" aria-label="Ton côté">
                <div className="board__active">
                    <FighterCard card={me.active} size="active" shield={me.shield} onClick={() => open(me.active.id, 'my-active')} />
                </div>
                <div className="board__row">
                    {me.bench.map(item => (
                        <FighterCard key={item.id} card={item} size="small" onClick={() => open(item.id, 'my-bench')} />
                    ))}
                </div>
                {me.reserve.length > 0 && (
                    <div className="board__hand">
                        {me.reserve.map(item => (
                            <FighterCard key={item.id} card={item} size="small" onClick={() => open(item.id, 'my-reserve')} />
                        ))}
                    </div>
                )}
            </section>

            <footer className="board__footer">
                <PlayerHeader name="Toi" player={me} reserveCount={me.reserve.length} card={myCard} />
                <div className="board__buttons">
                    <button
                        type="button"
                        className="board__action"
                        disabled={!can({ type: 'PASS' })}
                        onClick={() => act({ type: 'PASS' })}
                    >
                        Passer le tour
                    </button>
                    <button type="button" className="board__forfeit" onClick={forfeit}>Abandonner</button>
                </div>
            </footer>

            {inspected && card && (
                <div className="zoom" role="dialog" aria-modal="true" aria-label={card.name} onClick={() => setInspected(null)}>
                    <div className="zoom__content" onClick={event => event.stopPropagation()}>
                        <div className="zoom__card">
                            <FighterCard card={card} size="zoom" />
                        </div>
                        <div className="zoom__panel">
                            {card.abilities.map((ability, index) => {
                                const action: Action = { type: 'USE_ABILITY', index: index as 0 | 1 }
                                const playable = inspected.place === 'my-active'
                                return (
                                    <button
                                        key={ability.name}
                                        type="button"
                                        className="zoom__ability"
                                        disabled={!playable || !can(action)}
                                        onClick={() => act(action)}
                                    >
                                        <strong>{ability.name}</strong>
                                        <span>{ability.kind === 'attack' ? `${ability.value} dégâts` : `Bouclier ${ability.value}`}</span>
                                        <small>{ability.cost} énergie</small>
                                    </button>
                                )
                            })}

                            {inspected.place === 'my-bench' && (
                                <>
                                    <button
                                        type="button"
                                        className="board__action"
                                        disabled={!can({ type: 'SWITCH', from: me.active.id, to: card.id })}
                                        onClick={() => act({ type: 'SWITCH', from: me.active.id, to: card.id })}
                                    >
                                        Mettre en active
                                    </button>
                                    {me.reserve.map(item => (
                                        <button
                                            key={item.id}
                                            type="button"
                                            className="board__action"
                                            disabled={!can({ type: 'SWITCH', from: card.id, to: item.id })}
                                            onClick={() => act({ type: 'SWITCH', from: card.id, to: item.id })}
                                        >
                                            Échanger avec {item.name}
                                        </button>
                                    ))}
                                </>
                            )}

                            <button type="button" className="zoom__close" onClick={() => setInspected(null)}>Fermer</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
