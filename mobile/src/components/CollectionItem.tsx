import { Pressable, StyleSheet, Text } from 'react-native'
import { CardView } from '@/components/CardView'
import { RARITY_LABELS } from '@/labels'
import { fonts } from '@/theme'
import type { OwnedCard } from '@/types'

type CollectionItemProps = {
    card: OwnedCard
    width: number
    onPress: () => void
}

export function CollectionItem({ card, width, onPress }: CollectionItemProps) {
    return (
        <Pressable
            style={({ pressed }) => pressed && styles.pressed}
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={`${card.name}, ${RARITY_LABELS[card.rarity]}, quantité : ${card.quantity}`}
        >
            <CardView card={card} width={width} />
            {card.quantity > 1 && <Text style={styles.quantity}>×{card.quantity}</Text>}
        </Pressable>
    )
}

const styles = StyleSheet.create({
    pressed: {
        transform: [{ scale: 0.97 }],
    },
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
