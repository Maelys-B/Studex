import type { CSSProperties } from 'react'
import type { BattleCard } from '@shared/type'
import { getCardImage } from '../../boosters/assets/cardImages'
import { RARITY_COLORS } from '../../boosters/components/rarityColors'

type FighterCardProps = {
    card: BattleCard,
    size: 'active' | 'small' | 'zoom',
    selected?: boolean,
    shield?: number,
    onClick?: () => void
}

export function FighterCard({ card, size, selected = false, shield = 0, onClick }: FighterCardProps) {
    const percent = Math.round((card.hp / card.maxHp) * 100)
    const className = `fighter fighter--${size}${selected ? ' fighter--selected' : ''}${shield > 0 ? ' fighter--shielded' : ''}`
    const image = getCardImage(card.image ?? undefined)
    const style = { '--frame': RARITY_COLORS[card.rarity] } as CSSProperties

    const content = (
        <>
            {shield > 0 && (
                <span className="fighter__shield" aria-label={`Bouclier ${shield}`}>
                    <span aria-hidden="true">🛡️</span>{shield}
                </span>
            )}
            {image
                ? <img className="fighter__art" src={image} alt="" />
                : <span className="fighter__art fighter__art--empty" />}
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
        ? <button type="button" className={className} style={style} aria-pressed={selected} onClick={onClick}>{content}</button>
        : <div className={className} style={style}>{content}</div>
}
