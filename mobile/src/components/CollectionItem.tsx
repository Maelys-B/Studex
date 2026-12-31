import { StyleSheet, Text, View } from 'react-native'
import { CardView } from '@/components/CardView'
import { fonts } from '@/theme'
import type { OwnedCard, Rarity } from '@/types'

const RARITY_LABELS: Record<Rarity, string> = {
    common: 'Commune',
    uncommon: 'Peu commune',
    rare: 'Rare',
    epic: 'Épique',
    legendary: 'Légendaire',
}

export function CollectionItem({ card, width }: { card: OwnedCard, width: number }) {
    return (
        <View
            accessible
            accessibilityLabel={`${card.name}, ${RARITY_LABELS[card.rarity]}, quantité : ${card.quantity}`}
        >
            <CardView card={card} width={width} />
            {card.quantity > 1 && <Text style={styles.quantity}>×{card.quantity}</Text>}
        </View>
    )
}

const styles = StyleSheet.create({
    quantity: {
        position: 'absolute',
        top: -10,
        right: -6,
        paddingVertical: 2,
        paddingHorizontal: 10,
        borderRadius: 999,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        color: '#fff',
        fontFamily: fonts.bold,
        fontSize: 14,
        lineHeight: 18,
    },
})
