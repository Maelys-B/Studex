import { Image, StyleSheet, Text, View } from 'react-native'
import { AvatarView } from '@/components/cards/AvatarView'
import { cardStyles } from '@/components/cards/cardStyles'
import type { CardProps } from '@/components/cards/cardStyles'
import { getCardImage } from '@/services/cardImages'
import { fonts, rarityColors } from '@/theme'
import type { Card } from '@/types'

export function StudentCard({ card, width }: CardProps) {
    const titleSize = width * Math.min(0.13, 0.78 / (card.name.length * 0.72))
    const border = width * 0.035
    const margin = width * 0.03
    const artWidth = width * (card.avatar ? 1.33 : 0.85)
    const artHeight = width * (card.avatar ? 1.33 : 1.275)
    const artTop = width * (card.avatar ? 0.1 : -0.06)
    const artLeft = (width - artWidth) / 2 - border
    const artBottom = width * 1.5 - 2 * border - artTop - artHeight
    const artSize = { width: artWidth, height: artHeight }

    return (
        <View
            style={[cardStyles.card, styles.student, {
                width,
                borderWidth: border,
                borderRadius: width * 0.06,
                borderColor: rarityColors[card.rarity],
                backgroundColor: card.color ?? undefined,
            }]}
        >
            <View style={[styles.studentArt, artSize, { left: artLeft, bottom: artBottom }]}>
                <StudentArt card={card} />
            </View>
            <View style={[styles.studentPanel, { margin, paddingVertical: width * 0.04, paddingHorizontal: width * 0.02, borderRadius: width * 0.04, backgroundColor: card.color ?? undefined }]}>
                <View style={[styles.studentArt, artSize, { left: artLeft - margin, bottom: artBottom - margin }]}>
                    <StudentArt card={card} blurRadius={6} />
                </View>
                <View style={[StyleSheet.absoluteFill, styles.studentVeil]} />
                <Text style={[styles.studentName, { fontSize: titleSize, lineHeight: titleSize * 1.15 }]} numberOfLines={1}>{card.name}</Text>
                {card.subtitle ? (
                    <Text style={[styles.studentSubtitle, { fontSize: width * 0.07, lineHeight: width * 0.085 }]} numberOfLines={2}>{card.subtitle}</Text>
                ) : null}
            </View>
        </View>
    )
}

export function LargeStudentCard({ card, width }: CardProps) {
    const titleSize = width * Math.min(0.17, 0.88 / (card.name.length * 0.72))
    const border = width * 0.025
    const artWidth = width * (card.avatar ? 1.25 : 0.85)
    const artHeight = width * (card.avatar ? 1.25 : 1.275)

    return (
        <View
            style={[cardStyles.card, {
                width,
                padding: width * 0.05,
                borderWidth: border,
                borderRadius: width * 0.05,
                borderColor: rarityColors[card.rarity],
                backgroundColor: card.color ?? undefined,
            }]}
        >
            <View style={[styles.studentArt, { width: artWidth, height: artHeight, left: (width - artWidth) / 2 - border, bottom: 0 }]}>
                <StudentArt card={card} />
            </View>
            <Text style={[styles.largeName, { fontSize: titleSize, lineHeight: titleSize * 1.15 }]} numberOfLines={1}>{card.name}</Text>
            {card.subtitle ? (
                <Text style={[styles.largeSubtitle, { fontSize: width * 0.06, lineHeight: width * 0.075 }]}>{card.subtitle}</Text>
            ) : null}
        </View>
    )
}

function StudentArt({ card, blurRadius }: { card: Card, blurRadius?: number }) {
    if (card.avatar) return <AvatarView avatar={card.avatar} blurRadius={blurRadius} />
    return <Image source={getCardImage(card.image)} style={cardStyles.artImage} resizeMode="contain" blurRadius={blurRadius} />
}

const styles = StyleSheet.create({
    student: {
        justifyContent: 'flex-end',
    },
    studentArt: {
        position: 'absolute',
    },
    studentPanel: {
        overflow: 'hidden',
    },
    studentVeil: {
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
    },
    largeName: {
        color: '#fff',
        fontFamily: fonts.black,
        textTransform: 'uppercase',
    },
    largeSubtitle: {
        color: '#fff',
        fontFamily: fonts.semiBold,
    },
    studentName: {
        color: '#fff',
        fontFamily: fonts.black,
        textAlign: 'center',
        textTransform: 'uppercase',
    },
    studentSubtitle: {
        color: '#fff',
        fontFamily: fonts.semiBold,
        textAlign: 'center',
    },
})
