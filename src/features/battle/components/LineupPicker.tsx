import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import type { Lineup } from '@shared/protocol'
import { BOT_LEVELS } from '@shared/bots'
import type { Card } from '../../boosters/types'
import { BattleCardView } from '../../boosters/components/BattleCardView'
import { fetchDeck } from '../../deck/services/deckService'
import { useCardSelection } from '../../ui/hooks/useCardSelection'
import '../../ui/assets/cardPick.css'
import '../assets/LineupPicker.css'

const ROLES = ['Active', 'Banc', 'Banc']

type LineupPickerProps = {
    disabled: boolean,
    onConfirm: (lineup: Lineup, botId: string) => void
}

export function LineupPicker({ disabled, onConfirm }: LineupPickerProps) {
    const [deck, setDeck] = useState<{ size: number, cards: Card[] } | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [botId, setBotId] = useState(BOT_LEVELS[0].id)
    const { selected, settled, toggle, release } = useCardSelection(ROLES.length)

    useEffect(() => {
        fetchDeck()
            .then(setDeck)
            .catch(err => setError(err.message))
    }, [])

    if (error) return <p className="hand__message">{error}</p>
    if (!deck) return <p className="hand__message">Chargement de ton deck...</p>

    if (deck.cards.length !== deck.size) {
        return (
            <p className="hand__message">
                Ton deck n'est pas complet : il te faut {deck.size} cartes de combat pour lancer un combat.{' '}
                <Link to="/deck">Constitue ton deck</Link>.
            </p>
        )
    }

    const ready = selected.length === ROLES.length

    return (
        <div className="hand">
            <ul className="hand__fan">
                {deck.cards.map(card => {
                    const index = selected.indexOf(card.id)
                    const state = index === 0 ? 'active' : index > 0 ? 'bench' : ready ? 'reserve' : 'idle'
                    const isSettled = settled === card.id
                    return (
                        <li key={card.id} className="hand__item">
                            <button
                                type="button"
                                className={`card-pick hand__card hand__card--${state}${index >= 0 ? ' card-pick--picked' : ''}${isSettled ? ' card-pick--settled' : ''}`}
                                aria-pressed={index >= 0}
                                onClick={() => toggle(card.id)}
                                onMouseLeave={() => release(card.id)}
                                onBlur={() => release(card.id)}
                            >
                                {(index >= 0 || ready) && (
                                    <span className="hand__role">{index >= 0 ? ROLES[index] : 'Réserve'}</span>
                                )}
                                <BattleCardView card={card} />
                            </button>
                        </li>
                    )
                })}
            </ul>

            <fieldset className="hand__levels">
                <legend>Niveau du bot</legend>
                {BOT_LEVELS.map(level => (
                    <label key={level.id} className="hand__level">
                        <input
                            type="radio"
                            name="bot-level"
                            value={level.id}
                            checked={botId === level.id}
                            onChange={() => setBotId(level.id)}
                        />
                        <span className="hand__level-name">{level.label}</span>
                        <span className="hand__level-bot">{level.name}</span>
                    </label>
                ))}
            </fieldset>

            <button
                type="button"
                className="hand__start"
                disabled={!ready || disabled}
                onClick={() => onConfirm({ active: selected[0], bench: [selected[1], selected[2]] }, botId)}
            >
                Combattre le bot
            </button>
        </div>
    )
}
