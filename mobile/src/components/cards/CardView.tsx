import { BattleCard } from '@/components/cards/BattleCard'
import { CollectionCard } from '@/components/cards/CollectionCard'
import { LargeStudentCard, StudentCard } from '@/components/cards/StudentCard'
import type { CardProps } from '@/components/cards/cardStyles'

export function CardView({ card, width, large = false }: CardProps) {
    if (card.type === 'collection') return <CollectionCard card={card} width={width} large={large} />
    if (card.type === 'battle') return <BattleCard card={card} width={width} large={large} />
    if (large) return <LargeStudentCard card={card} width={width} />
    return <StudentCard card={card} width={width} />
}
