import { useState } from 'react'
import { BOT_LEVELS } from '@shared/bots'
import { BotAvatar } from './BotAvatar'
import '../assets/BotSelect.css'

type BotSelectProps = {
    disabled: boolean,
    onPlay: (botId: string) => void
}

export function BotSelect({ disabled, onPlay }: BotSelectProps) {
    const [botId, setBotId] = useState(BOT_LEVELS[0].id)

    return (
        <section className="bot-select" aria-label="Choix du bot">
            <ul className="bot-select__list">
                {BOT_LEVELS.map(level => (
                    <li key={level.id}>
                        <button
                            type="button"
                            className={`bot-row${level.id === botId ? ' bot-row--chosen' : ''}`}
                            aria-pressed={level.id === botId}
                            onClick={() => setBotId(level.id)}
                        >
                            <BotAvatar id={level.id} />
                            <span className="bot-row__text">
                                <span className="bot-row__name">{level.name}</span>
                                <span className="bot-row__label">{level.label}</span>
                            </span>
                        </button>
                    </li>
                ))}
            </ul>

            <button
                type="button"
                className="bot-select__play"
                disabled={disabled}
                onClick={() => onPlay(botId)}
            >
                Jouer
            </button>
        </section>
    )
}
