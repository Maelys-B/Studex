import type { Talent } from '@shared/talent'
import type { StudentCardView } from '@shared/protocol'
import { CardView } from '../../boosters/components/CardView'
import { TALENTS } from '../../creation-card/assets/talent'

type StudentBadgeProps = {
    name: string,
    talent: Talent,
    card?: StudentCardView | null
}

function StudentCard({ card }: { card: StudentCardView }) {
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
    const info = TALENTS.find(item => item.id === talent)

    return (
        <div className="student">
            <span className="student__card">
                {card ? <StudentCard card={card} /> : <span className="student__bot" aria-hidden="true">🤖</span>}
            </span>
            <span className="student__text">
                <strong className="student__name">{card?.name ?? name}</strong>
                {info && <span className="student__talent" title={info.description}>{info.label}</span>}
            </span>
            {info && <img className="student__talent-icon" src={info.icon} alt="" draggable={false} />}
        </div>
    )
}
