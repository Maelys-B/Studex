import type { CSSProperties } from 'react'
import { CardView } from '../../boosters/components/CardView'
import { CardTilt } from '../../boosters/components/CardTilt'
import { RARITY_COLORS, RARITY_LABEL } from '../../boosters/components/rarityColors'
import type { Rarity } from '../../boosters/types'
import type { OwnedCard } from '../types'
import '../assets/EvolutionModal.css'

type Props = {
    card: OwnedCard & { evolution: NonNullable<OwnedCard['evolution']> },
    busy: boolean,
    error: string,
    onConfirm: () => void,
    onClose: () => void
}

function EvolutionSide({ card, rarity, caption, locked }: { card: OwnedCard, rarity: Rarity, caption: string, locked?: boolean }) {
    return (
        <figure
            className={`evolution-modal__side${locked ? ' evolution-modal__side--locked' : ''}`}
            style={{ '--rarity': RARITY_COLORS[rarity] } as CSSProperties}
        >
            <figcaption className="evolution-modal__caption">{caption}</figcaption>
            <div className="evolution-modal__card">
                <CardTilt>
                    <CardView card={{ ...card, rarity }} />
                </CardTilt>
            </div>
            <span className="evolution-modal__rarity">{RARITY_LABEL[rarity]}</span>
        </figure>
    )
}

export function EvolutionModal({ card, busy, error, onConfirm, onClose }: Props) {
    const { to, cost } = card.evolution
    const duplicates = Math.max(card.quantity - 1, 0)
    const owned = Math.min(duplicates, cost)
    const ready = duplicates >= cost
    const missing = cost - owned

    return (
        <div
            className="evolution-modal"
            onClick={(e) => {
                e.stopPropagation()
                if (!busy) onClose()
            }}
        >
            <div
                className="evolution-modal__box"
                role="dialog"
                aria-modal="true"
                aria-labelledby="evolution-modal-title"
                onClick={(e) => e.stopPropagation()}
            >
                <h2 id="evolution-modal-title" className="evolution-modal__title">Évolution de {card.name}</h2>

                <div className="evolution-modal__stage">
                    <EvolutionSide card={card} rarity={card.rarity} caption="Ta carte" />

                    <div className="evolution-modal__middle">
                        <svg className="evolution-modal__arrow" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M4 12h15M13 5l7 7-7 7" />
                        </svg>
                        <div
                            className="evolution-modal__bar"
                            role="progressbar"
                            aria-valuemin={0}
                            aria-valuemax={cost}
                            aria-valuenow={owned}
                            aria-label="Doublons pour évoluer"
                        >
                            <span style={{ width: `${(owned / cost) * 100}%` }} />
                        </div>
                        <p className="evolution-modal__count">{owned} / {cost} doublons</p>
                        <p className="evolution-modal__hint">
                            {ready
                                ? `${cost} doublons seront sacrifiés.`
                                : `Il manque ${missing} doublon${missing > 1 ? 's' : ''}.`}
                        </p>
                    </div>

                    <EvolutionSide card={card} rarity={to} caption="Après l'évolution" locked={!ready} />
                </div>

                {error && <p className="evolution-modal__error">{error}</p>}

                <div className="evolution-modal__actions">
                    <button type="button" className="evolution-modal__cancel" onClick={onClose} disabled={busy}>
                        Fermer
                    </button>
                    <button type="button" className="evolution-modal__confirm" onClick={onConfirm} disabled={!ready || busy} autoFocus={ready}>
                        {busy ? 'Évolution...' : 'Faire évoluer'}
                    </button>
                </div>

                {ready && <p className="evolution-modal__warning">Cette action est définitive.</p>}
            </div>
        </div>
    )
}
