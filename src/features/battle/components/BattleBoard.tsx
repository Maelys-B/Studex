import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Action, BattleCard, BattleEvent, PlayerIndex, PlayerView, PublicPlayer } from '@shared/type'
import { isLegalAction } from '@shared/actions'
import { FighterCard } from './FighterCard'
import { buildEffects, effectKey } from '../services/battleEffects'
import { useCardFlight } from '../hooks/useCardFlight'
import { ReportModal } from '../../reports/components/ReportModal'
import { ConfirmModal } from '../../ui/components/ConfirmModal'
import '../assets/BattleBoard.css'
import { TURN_MS } from '@shared/protocol'
import { KOS_TO_WIN } from '@shared/rules'
import { TurnTimer } from './TurnTimer'
import { StudentBadge } from './StudentBadge'
import { fetchMyCard, type MyCard } from '../../creation-card/services/cardApi'
import type { StudentCardView } from '@shared/protocol'

type BattleBoardProps = {
    view: PlayerView,
    seq: number,
    timeLeftMs: number,
    opponentName: string,
    opponentIsBot: boolean,
    opponentCard: StudentCardView | null,
    opponentConnected: boolean,
    onAction: (action: Action) => void,
    onForfeit: () => void,
    events: BattleEvent[],
    spectator?: Spectator
}

export type Spectator = {
    name: string,
    status: string,
    controls: ReactNode,
    overlay?: ReactNode
}

type Place = 'my-active' | 'my-bench' | 'my-reserve' | 'opponent'

function PlayerPanel({ name, player, card, side, isBot, onReport }: { name: string, player: PublicPlayer, card?: StudentCardView | null, side: 'me' | 'opponent', isBot?: boolean, onReport?: () => void }) {
    return (
        <aside className={`panel board__panel board__panel--${side}`} aria-label={`Infos de ${name}`}>
            <div className="panel__outside">
                <div className="panel__ko" role="img" aria-label={`${player.knockouts} KO sur ${KOS_TO_WIN}`}>
                    {Array.from({ length: KOS_TO_WIN }, (_, index) => (
                        <span key={index} className={`ko-pip${index < player.knockouts ? ' ko-pip--filled' : ''}`} />
                    ))}
                </div>
            </div>
            {isBot && <span className="panel__bot">Bot</span>}
            <StudentBadge name={name} talent={player.talent} card={card} />
            {onReport && <button type="button" className="panel__report" onClick={onReport}>Signaler</button>}
        </aside>
    )
}

const ORB_CAP = 8

function EnergyOrbs({ amount, owner, side }: { amount: number, owner: string, side: 'me' | 'opponent' }) {
    const shown = Math.min(amount, ORB_CAP)

    return (
        <div className={`energy energy--${side}`} role="img" aria-label={`${owner} : ${amount} énergie${amount > 1 ? 's' : ''}`}>
            {amount === 0 && <span className="energy__orb energy__orb--empty" />}
            {Array.from({ length: shown }, (_, index) => (
                <span key={index} className="energy__orb" />
            ))}
            {amount > ORB_CAP && <span className="energy__more">+{amount - ORB_CAP}</span>}
        </div>
    )
}

function CostOrbs({ cost }: { cost: number }) {
    return (
        <span className="cost" aria-label={`${cost} énergie${cost > 1 ? 's' : ''}`}>
            {Array.from({ length: cost }, (_, index) => (
                <span key={index} className="cost__orb" aria-hidden="true" />
            ))}
        </span>
    )
}

function Slot({ kind, children }: { kind: 'active' | 'bench', children?: ReactNode }) {
    return <div className={`slot slot--${kind}`}>{children}</div>
}

const benchSlots = (cards: BattleCard[]) => [0, 1].map(index => cards[index] ?? null)

export function BattleBoard({ view, seq, timeLeftMs, opponentName, opponentIsBot, opponentCard, opponentConnected, onAction, onForfeit, events, spectator }: BattleBoardProps) {
    const [inspected, setInspected] = useState<{ id: number, place: Place } | null>(null)
    const [myCard, setMyCard] = useState<MyCard | null>(null)
    const [reporting, setReporting] = useState(false)
    const [forfeiting, setForfeiting] = useState(false)
    const { me, opponent, legalActions } = view
    const watching = spectator !== undefined
    const myName = spectator?.name ?? 'Toi'
    const spectatedName = spectator?.name
    const effects = useMemo(
        () => buildEffects(events, view.you, seq, spectatedName === undefined ? undefined : [spectatedName, opponentName]),
        [events, view.you, seq, spectatedName, opponentName]
    )
    const hitClass = seq % 2 === 0 ? 'fx-hit-a' : 'fx-hit-b'
    const opponentIndex: PlayerIndex = view.you === 0 ? 1 : 0
    const boardRef = useRef<HTMLDivElement>(null)
    useCardFlight(boardRef, seq)
    const myFlight = (id: number) => ({ flight: effectKey(view.you, id), flightOrigin: '.board__hand' })
    const opponentFlight = (id: number) => ({ flight: effectKey(opponentIndex, id), flightOrigin: '.board__opponent-hand' })
    const myFx = (id: number) => effects.cards[effectKey(view.you, id)]
    const opponentFx = (id: number) => effects.cards[effectKey(opponentIndex, id)]
    const fxFor = (player: PlayerIndex, id: number, lunge: string, attacker: 'me' | 'opponent') => [
        effects.hit.includes(effectKey(player, id)) ? hitClass : '',
        effects.attacker === attacker ? lunge : ''
    ].join(' ')
    const can = (action: Action) => isLegalAction(legalActions, action)
    const choosing = view.yourTurn && view.phase === 'choose_next'
    const benching = view.yourTurn && view.phase === 'choose_bench'
    const pickIds = legalActions.flatMap(action =>
        action.type === 'CHOOSE_NEXT' || action.type === 'CHOOSE_BENCH' ? [action.cardId] : []
    )
    const pickCards = [...me.bench, ...me.reserve].filter(item => pickIds.includes(item.id))
    const pick = (cardId: number) => act(choosing ? { type: 'CHOOSE_NEXT', cardId } : { type: 'CHOOSE_BENCH', cardId })

    const cardsByPlace: Record<Place, BattleCard[]> = {
        'my-active': [me.active],
        'my-bench': me.bench,
        'my-reserve': me.reserve,
        'opponent': [opponent.active, ...opponent.bench]
    }
    const card = inspected ? cardsByPlace[inspected.place].find(item => item.id === inspected.id) ?? null : null

    useEffect(() => {
        if (watching) return
        let active = true
        fetchMyCard()
            .then(result => {
                if (active) setMyCard(result)
            })
            .catch(() => {})
        return () => {
            active = false
        }
    }, [watching])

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
        setInspected({ id, place })
    }

    const pickTitle = choosing
        ? 'Ta carte active est KO : choisis ta nouvelle carte active'
        : 'Choisis la carte de ta main qui monte sur le banc'

    const status = spectator?.status ?? (choosing || benching
        ? 'Fais ton choix…'
        : view.yourTurn ? 'À toi de jouer !' : `Tour de ${opponentName}...`)

    const forfeit = () => setForfeiting(true)

    return (
        <div className={`board${seq === 0 ? ' board--entering' : ''}`} ref={boardRef}>
            <div className="board__opponent-hand" aria-label={`${opponent.reserveCount} cartes dans la main de ${opponentName}`}>
                <PlayerPanel name={opponentName} player={opponent} card={opponentCard} side="opponent" isBot={opponentIsBot} onReport={opponentIsBot ? undefined : () => setReporting(true)} />

                {Array.from({ length: opponent.reserveCount }, (_, index) => (
                    <span key={index} className="card-back" aria-hidden="true" />
                ))}
            </div>

            <aside className="panel board__turn">
                <p className="board__turn-count">Tour {view.turn} / {view.maxTurns}</p>
                {!watching && <TurnTimer key={`${seq}-${timeLeftMs}`} timeLeftMs={timeLeftMs} totalMs={TURN_MS} />}
                <p className="board__status" aria-live="polite">{status}</p>
                {!opponentConnected && (
                    <p className="board__warning" role="status">
                        {opponentName} s'est déconnecté. S'il ne revient pas dans les 60 secondes, tu gagnes.
                    </p>
                )}
            </aside>

            <div className="field">
                <EnergyOrbs amount={opponent.energy} owner={opponentName} side="opponent" />
                <EnergyOrbs amount={me.energy} owner={myName} side="me" />

                <section className="field__half field__half--opponent" aria-label={`Terrain de ${opponentName}`}>
                    <div className="field__bench">
                        {benchSlots(opponent.bench).map((item, index) => (
                            <Slot key={item?.id ?? `empty-${index}`} kind="bench">
                                {item && <FighterCard card={item} size="small" {...opponentFlight(item.id)} effects={opponentFx(item.id)} onClick={() => open(item.id, 'opponent')} />}
                            </Slot>
                        ))}
                    </div>
                    <div className="field__active">
                        <Slot kind="active">
                            <FighterCard card={opponent.active} size="active" {...opponentFlight(opponent.active.id)} shield={opponent.shield} effects={opponentFx(opponent.active.id)} fxClass={fxFor(opponentIndex, opponent.active.id, 'fx-lunge-down', 'opponent')} onClick={() => open(opponent.active.id, 'opponent')} />
                        </Slot>
                    </div>
                </section>

                <div className="field__center">
                    {effects.banner && <p key={seq} className="fx-banner" role="status">{effects.banner}</p>}
                </div>

                <section className="field__half field__half--me" aria-label={watching ? `Terrain de ${myName}` : 'Ton terrain'}>
                    <div className="field__active">
                        <Slot kind="active">
                            <FighterCard card={me.active} size="active" {...myFlight(me.active.id)} shield={me.shield} effects={myFx(me.active.id)} fxClass={fxFor(view.you, me.active.id, 'fx-lunge-up', 'me')} onClick={() => open(me.active.id, 'my-active')} />
                        </Slot>
                    </div>
                    <div className="field__bench">
                        {benchSlots(me.bench).map((item, index) => (
                            <Slot key={item?.id ?? `empty-${index}`} kind="bench">
                                {item && <FighterCard card={item} size="small" {...myFlight(item.id)} effects={myFx(item.id)} onClick={() => open(item.id, 'my-bench')} />}
                            </Slot>
                        ))}
                    </div>
                </section>
            </div>

            <div className="board__hand" aria-label={watching ? `Main de ${myName}` : 'Ta main'}>
                <PlayerPanel name={myName} player={me} card={myCard} side="me" isBot={watching} />

                {me.reserve.map(item => (
                    <FighterCard key={item.id} card={item} size="small" flight={effectKey(view.you, item.id)} effects={myFx(item.id)} onClick={() => open(item.id, 'my-reserve')} />
                ))}
            </div>

            <div className="board__buttons">
                {spectator ? spectator.controls : <>
                <button
                    type="button"
                    className="board__action board__action--primary"
                    disabled={!can({ type: 'PASS' })}
                    onClick={() => act({ type: 'PASS' })}
                >
                    Passer le tour
                </button>
                <button type="button" className="board__action board__action--danger" onClick={forfeit}>
                    Abandonner
                </button>
                </>}
            </div>

            {spectator?.overlay}

            {forfeiting && (
                <ConfirmModal
                    title="Abandonner le combat ?"
                    message="Tu perdras ce combat immédiatement. Cette action est définitive."
                    confirmLabel="Abandonner"
                    cancelLabel="Continuer à jouer"
                    danger
                    onConfirm={() => {
                        setForfeiting(false)
                        onForfeit()
                    }}
                    onCancel={() => setForfeiting(false)}
                />
            )}

            {reporting && (
                <ReportModal
                    target={{ kind: 'user', id: opponent.userId, name: opponentName }}
                    onClose={() => setReporting(false)}
                />
            )}

            {(choosing || benching) && pickCards.length > 0 && (
                <div className="zoom pick" role="dialog" aria-modal="true" aria-labelledby="pick-title">
                    <div className="pick__content">
                        <h2 id="pick-title" className="pick__title">{pickTitle}</h2>
                        <div className="pick__cards">
                            {pickCards.map(item => (
                                <FighterCard key={item.id} card={item} size="zoom" onClick={() => pick(item.id)} />
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {!choosing && !benching && inspected && card && (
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
                                        <CostOrbs cost={ability.cost} />
                                    </button>
                                )
                            })}

                            {inspected.place === 'my-bench' && (
                                <button
                                    type="button"
                                    className="board__action"
                                    disabled={!can({ type: 'SWITCH', from: me.active.id, to: card.id })}
                                    onClick={() => act({ type: 'SWITCH', from: me.active.id, to: card.id })}
                                >
                                    Mettre en active
                                </button>
                            )}

                            <button type="button" className="zoom__close" onClick={() => setInspected(null)}>Fermer</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
