import type { BattleCard } from '@shared/type'

type FighterCardProps = {
    card: BattleCard,
    size: 'active' | 'small',
    selected?: boolean,
    onClick?: () => void
}

export function FighterCard({ card, size, selected = false, onClick }: FighterCardProps) {
    const percent = Math.round((card.hp / card.maxHp) * 100)
    const className = `fighter fighter--${size}${selected ? ' fighter--selected' : ''}`

    const content = (
        <>
            <span className="fighter__name">{card.name}</span>
            <span
                className="fighter__hp"
                role="meter"
                aria-label={`Points de vie de ${card.name}`}
                aria-valuemin={0}
                aria-valuemax={card.maxHp}
                aria-valuenow={card.hp}
            >
                <span className="fighter__hp-bar" style={{ width: `${percent}%` }} />
            </span>
            <span className="fighter__hp-text">{card.hp} / {card.maxHp} PV</span>
        </>
    )

    return onClick
        ? <button type="button" className={className} aria-pressed={selected} onClick={onClick}>{content}</button>
        : <div className={className}>{content}</div>
}