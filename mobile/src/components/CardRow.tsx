import { StyleSheet, Text, View } from 'react-native'
import { colors, fonts, rarityColors } from '@/theme'
import type { OwnedCard, Rarity } from '@/types'

const RARITY_LABELS: Record<Rarity, string> = {
    common: 'Commune',
    uncommon: 'Peu commune',
    rare: 'Rare',
    epic: 'Épique',
    legendary: 'Légendaire',
}

export function CardRow({ card }: { card: OwnedCard }) {
    return (
        <View style={[styles.row, { borderColor: rarityColors[card.rarity] }]}>
            <View style={styles.texts}>
                <Text style={styles.name}>{card.name}</Text>
                <Text style={[styles.rarity, { color: rarityColors[card.rarity] }]}>{RARITY_LABELS[card.rarity]}</Text>
            </View>
            <Text style={styles.quantity}>×{card.quantity}</Text>
        </View>
    )
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 12,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderRadius: 14,
        backgroundColor: colors.panel,
    },
    texts: {
        flex: 1,
        gap: 2,
    },
    name: {
        color: colors.cream,
        fontFamily: fonts.bold,
        fontSize: 16,
    },
    rarity: {
        fontFamily: fonts.semiBold,
        fontSize: 14,
    },
    quantity: {
        color: colors.cream,
        fontFamily: fonts.bold,
        fontSize: 16,
    },
})
