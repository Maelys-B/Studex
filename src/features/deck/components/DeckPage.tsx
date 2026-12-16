import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { BattleCardView } from '../../boosters/components/BattleCardView'
import { RARITY_COLORS, RARITY_LABEL } from '../../boosters/components/rarityColors'
import { getCardImage } from '../../boosters/assets/cardImages'
import type { Card, Rarity } from '../../boosters/types'
import { fetchCollection } from '../../collection/services/collectionService'
import type { OwnedCard } from '../../collection/types'
import { PageTitle } from '../../ui/components/PageTitle'
import { useCardSelection } from '../../ui/hooks/useCardSelection'
import '../../ui/assets/cardPick.css'
import { fetchDeck, saveDeck } from '../services/deckService'
import '../assets/DeckPage.css'

const RARITY_ORDER: Rarity[] = ['common', 'uncommon', 'rare', 'epic', 'legendary']

const isUsable = (card: OwnedCard) => card.type === 'battle' && !!card.hp && card.attacks?.length === 2

function bestCopyPerCard(cards: OwnedCard[]): OwnedCard[] {
    const best = new Map<number, OwnedCard>()
    for (const card of cards) {
        const current = best.get(card.id)
        if (!current || RARITY_ORDER.indexOf(card.rarity) > RARITY_ORDER.indexOf(current.rarity)) {
            best.set(card.id, card)
        }
    }
    return [...best.values()].sort(
        (a, b) => RARITY_ORDER.indexOf(b.rarity) - RARITY_ORDER.indexOf(a.rarity) || a.name.localeCompare(b.name)
    )
}

const sameIds = (a: number[], b: number[]) => a.length === b.length && a.every(id => b.includes(id))

function DeckSlot({ card, onRemove }: { card?: Card, onRemove: (id: number) => void }) {
    if (!card) return <li className="deck-slot deck-slot--empty" />

    const art = getCardImage(card.image)

    return (
        <li className="deck-slot" style={{ '--rarity': RARITY_COLORS[card.rarity] } as CSSProperties}>
            <button
                type="button"
                className="deck-slot__button"
                onClick={() => onRemove(card.id)}
                title={`${RARITY_LABEL[card.rarity]} — retirer du deck`}
                aria-label={`Retirer ${card.name} du deck`}
            >
                {art && <span className="deck-slot__art" style={{ backgroundImage: `url(${art})` }} aria-hidden="true" />}
                <span className="deck-slot__name">{card.name}</span>
                <span className="deck-slot__hp">{card.hp} PV</span>
                <span className="deck-slot__remove" aria-hidden="true">
                    <svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg>
                </span>
            </button>
        </li>
    )
}

export function DeckPage() {
    const [cards, setCards] = useState<OwnedCard[] | null>(null)
    const [size, setSize] = useState(5)
    const [saved, setSaved] = useState<number[]>([])
    const [error, setError] = useState('')
    const [message, setMessage] = useState('')
    const [busy, setBusy] = useState(false)
    const { selected, settled, toggle, remove, release, reset } = useCardSelection(size)

    useEffect(() => {
        Promise.all([fetchCollection(), fetchDeck()])
            .then(([collection, deck]) => {
                setCards(bestCopyPerCard(collection.filter(isUsable)))
                setSize(deck.size)
                const ids = deck.cards.map(card => card.id)
                reset(ids)
                setSaved(ids)
            })
            .catch(err => setError(err.message))
    }, [reset])

    const clearNotices = () => {
        setMessage('')
        setError('')
    }

    const pick = (id: number) => {
        clearNotices()
        toggle(id)
    }

    const unpick = (id: number) => {
        clearNotices()
        remove(id)
    }

    const save = () => {
        setBusy(true)
        clearNotices()
        saveDeck(selected)
            .then(deck => {
                setSaved(deck.cards.map(card => card.id))
                setMessage('Deck enregistré.')
            })
            .catch(err => setError(err.message))
            .finally(() => setBusy(false))
    }

    if (error && !cards) return <p className="deck__message">{error}</p>
    if (!cards) return <p className="deck__message">Chargement de tes cartes...</p>

    const complete = selected.length === size
    const changed = !sameIds(selected, saved)
    const slots = Array.from({ length: size }, (_, i) => cards.find(card => card.id === selected[i]))

    if (cards.length < size) {
        return (
            <section className="page-shell deck">
                <div className="page-shell__head"><PageTitle>Mon deck</PageTitle></div>
                <p className="deck__message">
                    Il te faut au moins {size} cartes de combat différentes pour constituer un deck.
                    Tu en as {cards.length} : ouvre des boosters pour en obtenir.
                </p>
            </section>
        )
    }

    return (
        <section className="page-shell deck">
            <div className="page-shell__head"><PageTitle>Mon deck</PageTitle></div>

            <div className="deck__layout">
                <div className="deck__browser">
                    <ul className="deck__grid">
                        {cards.map(card => {
                            const isSelected = selected.includes(card.id)
                            const full = !isSelected && selected.length >= size
                            const isSettled = settled === card.id
                            return (
                                <li key={card.id}>
                                    <button
                                        type="button"
                                        className={`card-pick deck__card${isSelected ? ' card-pick--picked deck__card--selected' : ''}${isSettled ? ' card-pick--settled' : ''}`}
                                        aria-pressed={isSelected}
                                        disabled={full}
                                        onClick={() => pick(card.id)}
                                        onMouseLeave={() => release(card.id)}
                                        onBlur={() => release(card.id)}
                                    >
                                        <BattleCardView card={card} />
                                    </button>
                                </li>
                            )
                        })}
                    </ul>
                </div>

                <aside className="deck-panel">
                    <header className="deck-panel__head">
                        <h2>Deck</h2>
                        <span className={`deck-panel__count${complete ? ' deck-panel__count--full' : ''}`}>
                            {selected.length} / {size}
                        </span>
                    </header>

                    <div className="deck-panel__gauge" aria-hidden="true">
                        <span style={{ width: `${(selected.length / size) * 100}%` }} />
                    </div>

                    <ul className="deck-panel__list">
                        {slots.map((card, index) => (
                            <DeckSlot key={card?.id ?? `vide-${index}`} card={card} onRemove={unpick} />
                        ))}
                    </ul>

                    <div className="deck-panel__foot">
                        {error && <p className="deck__error" role="alert">{error}</p>}
                        {message && <p className="deck__saved" role="status">{message}</p>}
                        <button type="button" className="deck__save" disabled={!complete || !changed || busy} onClick={save}>
                            {busy ? 'Enregistrement...' : changed ? 'Enregistrer' : 'Deck à jour'}
                        </button>
                    </div>
                </aside>
            </div>
        </section>
    )
}
