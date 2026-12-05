import { useState } from 'react'
import type { Talent } from '@shared/talent'
import type { MyCard } from '../../creation-card/services/cardApi'
import { CardView } from '../../boosters/components/CardView'
import { TALENTS } from '../../creation-card/assets/talent'

type StudentBadgeProps = {
    name: string,
    talent: Talent,
    card?: MyCard | null
}

function StudentCard({ card }: { card: MyCard }) {
    return (
        <CardView
            card={{
                id: card.id,
                name: card.name,
                position_collection: 0,
                subtitle: card.subtitle,
                color: card.color,
                avatar: card.avatar,
                rarity: card.rarity,
                type: 'student'
            }}
        />
    )
}

export function StudentBadge({ name, talent, card }: StudentBadgeProps) {
    const [open, setOpen] = useState(false)
    const info = TALENTS.find(item => item.id === talent)

    return (
        <>
            <button type="button" className="student" onClick={() => setOpen(true)}>
                <span className="student__card">
                    {card ? <StudentCard card={card} /> : <span className="student__bot" aria-hidden="true">🤖</span>}
                </span>
                <span className="student__text">
                    <strong className="student__name">{card?.name ?? name}</strong>
                    {info && <span className="student__talent">{info.label}</span>}
                </span>
            </button>

            {open && (
                <div className="zoom" role="dialog" aria-modal="true" aria-label={card?.name ?? name} onClick={() => setOpen(false)}>
                    <div className="zoom__content" onClick={event => event.stopPropagation()}>
                        <div className="zoom__card student__big">
                            {card ? <StudentCard card={card} /> : <span className="student__bot" aria-hidden="true">🤖</span>}
                        </div>
                        <div className="zoom__panel">
                            {info && (
                                <div className="zoom__ability">
                                    <strong>Talent : {info.label}</strong>
                                    <span>{info.description}</span>
                                </div>
                            )}
                            <button type="button" className="zoom__close" onClick={() => setOpen(false)}>Fermer</button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}
