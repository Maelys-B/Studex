import { useEffect, useState } from 'react'
import type { Lineup } from '@shared/protocol'
import type { OwnedCard } from '../../collection/types'
import { fetchCollection } from '../../collection/services/collectionService'
import { BattleCardView } from '../../boosters/components/BattleCardView'
import '../assets/LineupPicker.css'

const DECK_SIZE = 5
const ROLES = ['Active', 'Banc', 'Banc']

type LineupPickerProps = {
    disabled: boolean,
    onConfirm: (lineup: Lineup) => void
}

export function LineupPicker({ disabled, onConfirm }: LineupPickerProps) {
    const [cards, setCards] = useState<OwnedCard[] | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [selected, setSelected] = useState<number[]>([])

    useEffect(() => {
        fetchCollection()
            .then(collection => setCards(collection.filter(card => card.type === 'battle' && card.hp && card.attacks?.length === 2)))
            .catch(err => setError(err.message))
    }, [])

    const toggle = (id: number) =>
        setSelected(current => {
            if (current.includes(id)) return current.filter(other => other !== id)
            if (current.length < ROLES.length) return [...current, id]
            return current
        })

    if (error) return <p className="lineup__message">{error}</p>
    if (!cards) return <p className="lineup__message">Chargement de tes cartes...</p>
    if (cards.length < DECK_SIZE) {
        return (
            <p className="lineup__message">
                Il te faut au moins {DECK_SIZE} cartes de combat pour jouer. Tu en as {cards.length} : ouvre des boosters pour en obtenir.
            </p>
        )
    }

    const ready = selected.length === ROLES.length

    return (
        <div className="lineup">
            <p className="lineup__hint">Choisis ta carte active, puis 2 cartes de banc.</p>
            <ul className="lineup__grid">
                {cards.map(card => {
                    const index = selected.indexOf(card.id)
                    return (
                        <li key={card.id}>
                            <button
                                type="button"
                                className={`lineup__card${index >= 0 ? ' lineup__card--selected' : ''}`}
                                aria-pressed={index >= 0}
                                onClick={() => toggle(card.id)}
                            >
                                {index >= 0 && <span className="lineup__role">{ROLES[index]}</span>}
                                <BattleCardView card={card} />
                            </button>
                        </li>
                    )
                })}
            </ul>
            <button
                type="button"
                className="lineup__start"
                disabled={!ready || disabled}
                onClick={() => onConfirm({ active: selected[0], bench: [selected[1], selected[2]] })}
            >
                Combattre le bot
            </button>
        </div>
    )
}