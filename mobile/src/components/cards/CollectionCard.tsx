import { Image, StyleSheet, Text, View } from 'react-native'
import { cardStyles } from '@/components/cards/cardStyles'
import type { CardProps } from '@/components/cards/cardStyles'
import { getCardImage } from '@/services/cardImages'
import { fonts, rarityColors } from '@/theme'

export function CollectionCard({ card, width, large }: CardProps) {
    return (
        <View
            style={[cardStyles.card, {
                width,
                padding: width * 0.05,
                borderRadius: width * 0.06,
                backgroundColor: rarityColors[card.rarity],
            }]}
        >
            <View style={[cardStyles.art, { borderRadius: width * 0.04 }]}>
                <Image source={getCardImage(card.image)} style={cardStyles.artImage} resizeMode="cover" />
            </View>
            <View style={[styles.ribbon, { marginTop: -width * 0.08, borderRadius: width * 0.07 }]}>
                <Text style={[styles.ribbonText, { fontSize: width * 0.1 }]}>{card.name}</Text>
            </View>
            <View style={[styles.textBox, large && { paddingVertical: width * 0.03 }, { borderRadius: width * 0.04 }]}>
                {large && card.description ? (
                    <Text style={[styles.description, { fontSize: width * 0.042, lineHeight: width * 0.055, marginBottom: width * 0.02 }]}>{card.description}</Text>
                ) : null}
                <View style={styles.numberRow}>
                    <View style={styles.line} />
                    <Text style={[styles.number, { fontSize: width * (large ? 0.06 : 0.075) }]}>{card.position_collection}</Text>
                    <View style={styles.line} />
                </View>
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    ribbon: {
        marginHorizontal: 4,
        marginBottom: 4,
        paddingVertical: 2,
        paddingHorizontal: 6,
        backgroundColor: '#fff',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.25)',
    },
    ribbonText: {
        color: '#3a3a3a',
        fontFamily: fonts.handwritten,
        textAlign: 'center',
    },
    textBox: {
        paddingVertical: 4,
        paddingHorizontal: 8,
        backgroundColor: '#f3f3f3',
    },
    description: {
        color: '#444',
        fontFamily: fonts.semiBold,
        textAlign: 'center',
    },
    numberRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    number: {
        color: '#333',
        fontFamily: fonts.bold,
    },
    line: {
        flex: 1,
        height: 1,
        backgroundColor: '#bdbdbd',
    },
})
