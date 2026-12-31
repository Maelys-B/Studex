import { Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { CardView } from '@/components/cards/CardView'
import { RARITY_LABELS } from '@/labels'
import { colors, fonts, rarityColors } from '@/theme'
import type { OwnedCard } from '@/types'

type CardDetailProps = {
    card: OwnedCard
    onClose: () => void
}

export function CardDetail({ card, onClose }: CardDetailProps) {
    const insets = useSafeAreaInsets()
    const { width, height } = useWindowDimensions()
    const cardWidth = Math.min(width * 0.88, (height - insets.top - insets.bottom - 150) * 2 / 3)
    const rarityColor = rarityColors[card.rarity]

    return (
        <Modal transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
            <View style={styles.backdrop}>
                <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 64, paddingBottom: insets.bottom + 24 }]}>
                    <CardView card={card} width={cardWidth} large />
                    <View style={styles.badges}>
                        <Text style={[styles.badge, { borderColor: rarityColor, color: rarityColor }]}>{RARITY_LABELS[card.rarity]}</Text>
                        <Text style={[styles.badge, styles.quantity]}>{card.quantity} exemplaire{card.quantity > 1 ? 's' : ''}</Text>
                    </View>
                </ScrollView>
                <Pressable
                    style={({ pressed }) => [styles.close, { top: insets.top + 12 }, pressed && styles.pressed]}
                    onPress={onClose}
                    accessibilityRole="button"
                    accessibilityLabel="Fermer"
                >
                    <Text style={styles.closeText}>×</Text>
                </Pressable>
            </View>
        </Modal>
    )
}

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(10, 13, 26, 0.92)',
    },
    content: {
        flexGrow: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 20,
        paddingHorizontal: 20,
    },
    badges: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: 10,
    },
    badge: {
        paddingVertical: 4,
        paddingHorizontal: 14,
        borderWidth: 1.5,
        borderRadius: 999,
        backgroundColor: colors.background,
        fontFamily: fonts.bold,
        fontSize: 14,
        lineHeight: 20,
    },
    quantity: {
        borderColor: colors.panelBorder,
        color: colors.cream,
    },
    close: {
        position: 'absolute',
        right: 16,
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: colors.accent,
        borderRadius: 22,
        backgroundColor: colors.navy,
    },
    closeText: {
        color: colors.cream,
        fontFamily: fonts.bold,
        fontSize: 26,
        lineHeight: 30,
    },
    pressed: {
        opacity: 0.6,
    },
})
