import { useState } from 'react'
import { BOT_LEVELS } from '@shared/bots'
import { BotAvatar } from './BotAvatar'
import type { Opponent } from '../types'
import '../assets/OpponentSelect.css'

const QUEUE_ID = 'queue'

type OpponentSelectProps = {
    disabled: boolean,
    onPlay: (opponent: Opponent) => void
}

export function OpponentSelect({ disabled, onPlay }: OpponentSelectProps) {
    const [choice, setChoice] = useState(QUEUE_ID)

    const row = (id: string) => `opponent-row${id === choice ? ' opponent-row--chosen' : ''}`
    const play = () => onPlay(choice === QUEUE_ID ? { kind: 'queue' } : { kind: 'bot', botId: choice })

    return (
        <section className="opponent-select" aria-label="Choix de l'adversaire">
            <ul className="opponent-select__list">
                <li>
                    <button
                        type="button"
                        className={row(QUEUE_ID)}
                        aria-pressed={choice === QUEUE_ID}
                        onClick={() => setChoice(QUEUE_ID)}
                    >
                        <span className="opponent-row__versus" aria-hidden="true">VS</span>
                        <span className="opponent-row__text">
                            <span className="opponent-row__name">Joueur en ligne</span>
                            <span className="opponent-row__label">Classé · un bot prend le relais si personne ne vient</span>
                        </span>
                    </button>
                </li>

                {BOT_LEVELS.map(level => (
                    <li key={level.id}>
                        <button
                            type="button"
                            className={row(level.id)}
                            aria-pressed={level.id === choice}
                            onClick={() => setChoice(level.id)}
                        >
                            <BotAvatar id={level.id} />
                            <span className="opponent-row__text">
                                <span className="opponent-row__name">{level.name}</span>
                                <span className="opponent-row__label">Entraînement · {level.label}</span>
                            </span>
                        </button>
                    </li>
                ))}
            </ul>

            <button
                type="button"
                className="opponent-select__play"
                disabled={disabled}
                onClick={play}
            >
                Jouer
            </button>
        </section>
    )
}
