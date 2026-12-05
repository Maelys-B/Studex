import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { evolveCard, fetchCollection, sellCards } from '../services/collectionService'
import { CardByType } from '../../boosters/components/CardByType'
import { CardTilt } from '../../boosters/components/CardTilt'
import { RARITY_COLORS, RARITY_LABEL } from '../../boosters/components/rarityColors'
import type { CardKind, Rarity } from '../../boosters/types'
import { ownedKey, type OwnedCard, type OwnedKey } from '../types'
import { ReportModal } from '../../reports/components/ReportModal'
import { EvolutionModal } from './EvolutionModal'
import '../assets/CollectionPage.css'

type TypeFilter = 'all' | CardKind
type SortOrder = 'recent' | 'oldest' | 'rarity' | 'quantity'

const RARITY_ORDER: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary']

const duplicatesOf = (card: OwnedCard) => Math.max(card.quantity - 1, 0)

function RarityBadge({ rarity }: { rarity: Rarity }) {
    return (
        <span className="collection-evolution__rarity" style={{ '--rarity': RARITY_COLORS[rarity] } as CSSProperties}>
            {RARITY_LABEL[rarity]}
        </span>
    )
}

function sortCards(cards: OwnedCard[], order: SortOrder): OwnedCard[] {
    return [...cards].sort((a, b) => {
        if (order === 'recent') {
            return b.obtained_at.localeCompare(a.obtained_at)
        }
        if (order === 'oldest') {
            return a.obtained_at.localeCompare(b.obtained_at)
        }
        if (order === 'quantity') {
            return b.quantity - a.quantity
        }
        return RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity)
    })
}

type CollectionPageProps = {
    onCoinsChange: (coins: number) => void
}

export function CollectionPage({ onCoinsChange }: CollectionPageProps) {
    const [cards, setCards] = useState<OwnedCard[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [typeFilter, setTypeFilter] = useState<TypeFilter>('all')
    const [sortOrder, setSortOrder] = useState<SortOrder>('recent')
    const [selectedKey, setSelectedKey] = useState<OwnedKey | null>(null)
    const [busy, setBusy] = useState(false)
    const [actionError, setActionError] = useState('')
    const [pendingSellAll, setPendingSellAll] = useState<boolean | null>(null)
    const [lastSale, setLastSale] = useState(0)
    const [reporting, setReporting] = useState(false)
    const [pendingEvolution, setPendingEvolution] = useState(false)
    const [evolutionMessage, setEvolutionMessage] = useState('')
    const [evolutionError, setEvolutionError] = useState('')

    useEffect(() => {
        fetchCollection()
            .then(setCards)
            .catch(err => setError(err.message))
            .finally(() => setLoading(false))
    }, [])

    const selectedCard = cards.find(card => ownedKey(card) === selectedKey) ?? null

    const closeModal = () => {
        setSelectedKey(null)
        setActionError('')
        setPendingSellAll(null)
        setLastSale(0)
        setReporting(false)
        setPendingEvolution(false)
        setEvolutionMessage('')
    }

    useEffect(() => {
        if (selectedKey === null) {
            return
        }
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key !== 'Escape') {
                return
            }
            if (pendingSellAll !== null) {
                setPendingSellAll(null)
            } else if (pendingEvolution) {
                if (!busy) setPendingEvolution(false)
            } else {
                closeModal()
            }
        }
        window.addEventListener('keydown', onKeyDown)
        return () => window.removeEventListener('keydown', onKeyDown)
    }, [selectedKey, pendingSellAll, pendingEvolution, busy])

    const openEvolution = () => {
        setEvolutionError('')
        setPendingEvolution(true)
    }

    const handleEvolve = async (card: OwnedCard) => {
        setBusy(true)
        setActionError('')
        setEvolutionError('')
        setLastSale(0)
        setEvolutionMessage('')
        try {
            const result = await evolveCard(card.id, card.rarity)
            setCards(await fetchCollection())
            setSelectedKey(ownedKey({ id: card.id, rarity: result.to }))
            setPendingEvolution(false)
            const unlocked = result.unlocked ? ' Nouvelle rareté débloquée dans les boosters !' : ''
            setEvolutionMessage(`${card.name} est passée en ${RARITY_LABEL[result.to].toLowerCase()} !${unlocked}`)
        } catch (err) {
            setEvolutionError(err instanceof Error ? err.message : 'Erreur serveur')
        } finally {
            setBusy(false)
        }
    }

    const handleSell = async (card: OwnedCard, all: boolean) => {
        const count = all ? card.quantity : 1
        setPendingSellAll(null)
        setBusy(true)
        setActionError('')
        setLastSale(0)
        try {
            const { earned, coins } = await sellCards(card.id, card.rarity, count)
            setCards(current => current
                .map(c => ownedKey(c) === ownedKey(card) ? { ...c, quantity: c.quantity - count } : c)
                .filter(c => c.quantity > 0)
            )
            setLastSale(earned)
            onCoinsChange(coins)
        } catch (err) {
            if (err instanceof Error) {
                setActionError(err.message)
            }
        } finally {
            setBusy(false)
        }
    }

    if (loading) {
        return <p className="collection-page__empty">Chargement...</p>
    }

    if (error) {
        return <p className="collection-page__error">{error}</p>
    }

    if (cards.length === 0) {
        return <p className="collection-page__empty">Aucune carte pour l'instant, ouvre un booster !</p>
    }

    const filteredCards = typeFilter === 'all' ? cards : cards.filter(card => card.type === typeFilter)
    const visibleCards = sortCards(filteredCards, sortOrder)

    return (
        <section className="collection-page">
            <div className="collection-page__filters">
                <label>
                    Type
                    <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value as TypeFilter)}>
                        <option value="all">Tous</option>
                        <option value="collection">Collection</option>
                        <option value="battle">Combat</option>
                        <option value="student">Étudiant</option>
                    </select>
                </label>

                <label>
                    Trier par
                    <select value={sortOrder} onChange={(e) => setSortOrder(e.target.value as SortOrder)}>
                        <option value="recent">Plus récentes</option>
                        <option value="oldest">Plus anciennes</option>
                        <option value="rarity">Rareté</option>
                        <option value="quantity">Quantité</option>
                    </select>
                </label>
            </div>

            {visibleCards.length === 0 ? (
                <p className="collection-page__empty">Aucune carte de ce type.</p>
            ) : (
                <ul className="collection-page__grid">
                    {visibleCards.map(card => (
                        <li
                            key={ownedKey(card)}
                            className="collection-page__item"
                            style={{ '--rarity': RARITY_COLORS[card.rarity] } as CSSProperties}
                        >
                            <button
                                type="button"
                                className="collection-page__card-button"
                                onClick={() => setSelectedKey(ownedKey(card))}
                                aria-label={`Voir ${card.name}`}
                            >
                                <CardByType card={card} />
                            </button>
                            {card.quantity > 1 && <span className="collection-page__quantity">×{card.quantity}</span>}
                        </li>
                    ))}
                </ul>
            )}

            {selectedCard && (
                <div className="collection-modal" onClick={closeModal}>
                    <div
                        className="collection-modal__content"
                        role="dialog"
                        aria-modal="true"
                        aria-label={selectedCard.name}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="collection-modal__card">
                            <CardTilt>
                                <CardByType card={selectedCard} />
                            </CardTilt>
                            <button type="button" className="collection-modal__close" onClick={closeModal} aria-label="Fermer">
                                
                                <svg viewBox="0 0 24 24" aria-hidden="true">
                                    <path d="M6 6l12 12M18 6L6 18" />
                                </svg>
                            </button>
                        </div>

                        <div className="collection-modal__side">
                            <p className="collection-modal__quantity">
                                {selectedCard.quantity} exemplaire{selectedCard.quantity > 1 ? 's' : ''}
                            </p>

                            {selectedCard.evolution && (() => {
                                const { to, cost } = selectedCard.evolution
                                const owned = Math.min(duplicatesOf(selectedCard), cost)
                                const ready = duplicatesOf(selectedCard) >= cost
                                return (
                                    <div className={`collection-evolution${ready ? ' collection-evolution--ready' : ''}`}>
                                        <p className="collection-evolution__title">Évolution</p>
                                        <p className="collection-evolution__path">
                                            <RarityBadge rarity={selectedCard.rarity} />
                                            <svg viewBox="0 0 24 24" aria-label="vers"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                                            <RarityBadge rarity={to} />
                                        </p>
                                        <div
                                            className="collection-evolution__bar"
                                            role="progressbar"
                                            aria-valuemin={0}
                                            aria-valuemax={cost}
                                            aria-valuenow={owned}
                                            aria-label="Doublons pour évoluer"
                                        >
                                            <span style={{ width: `${(owned / cost) * 100}%` }} />
                                        </div>
                                        <p className="collection-evolution__count">{owned} / {cost} doublons</p>
                                        <button
                                            type="button"
                                            className="collection-evolution__button"
                                            disabled={busy}
                                            onClick={openEvolution}
                                        >
                                            {ready ? 'Faire évoluer' : "Voir l'évolution"}
                                        </button>
                                    </div>
                                )
                            })()}

                            {evolutionMessage && <p className="collection-evolution__done" role="status">{evolutionMessage}</p>}

                            <div className="collection-modal__actions">
                                <button type="button" className="collection-modal__sell" disabled={busy} onClick={() => setPendingSellAll(false)}>
                                    Vendre un exemplaire (+{selectedCard.sell_price})
                                </button>
                                {selectedCard.quantity > 1 && (
                                    <button type="button" className="collection-modal__sell" disabled={busy} onClick={() => setPendingSellAll(true)}>
                                        Vendre tout ×{selectedCard.quantity} (+{selectedCard.quantity * selectedCard.sell_price})
                                    </button>
                                )}
                            </div>

                            {lastSale > 0 && <p className="collection-modal__sale">+{lastSale} coins</p>}

                            {actionError && <p className="collection-modal__error">{actionError}</p>}

                            {selectedCard.can_report && (
                                <button type="button" className="collection-modal__report" onClick={() => setReporting(true)}>
                                    Signaler la carte
                                </button>
                            )}
                        </div>
                    </div>

                    {pendingSellAll !== null && (
                        <div
                            className="collection-confirm"
                            onClick={(e) => {
                                e.stopPropagation()
                                setPendingSellAll(null)
                            }}
                        >
                            <div
                                className="collection-confirm__box"
                                role="alertdialog"
                                aria-modal="true"
                                aria-labelledby="collection-confirm-title"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <p id="collection-confirm-title" className="collection-confirm__title">
                                    {pendingSellAll
                                        ? `Vendre les ${selectedCard.quantity} exemplaires de « ${selectedCard.name} » pour ${selectedCard.quantity * selectedCard.sell_price} coins ?`
                                        : `Vendre un exemplaire de « ${selectedCard.name} » pour ${selectedCard.sell_price} coins ?`}
                                </p>
                                <p className="collection-confirm__text">Cette action est définitive.</p>
                                <div className="collection-modal__actions">
                                    <button type="button" onClick={() => setPendingSellAll(null)} autoFocus>Annuler</button>
                                    <button type="button" className="collection-modal__sell" onClick={() => handleSell(selectedCard, pendingSellAll)}>
                                        Vendre
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {pendingEvolution && selectedCard.evolution && (
                        <EvolutionModal
                            card={{ ...selectedCard, evolution: selectedCard.evolution }}
                            busy={busy}
                            error={evolutionError}
                            onConfirm={() => handleEvolve(selectedCard)}
                            onClose={() => setPendingEvolution(false)}
                        />
                    )}

                    {reporting && (
                        <ReportModal
                            target={{ kind: 'card', id: selectedCard.id, name: selectedCard.name }}
                            onClose={() => setReporting(false)}
                        />
                    )}
                </div>
            )}
        </section>
    )
}
