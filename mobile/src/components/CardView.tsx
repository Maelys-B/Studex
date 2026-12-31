import { Image, StyleSheet, Text, View } from 'react-native'
import { AvatarView } from '@/components/AvatarView'
import { getCardImage } from '@/services/cardImages'
import { fonts, rarityColors } from '@/theme'
import type { Card } from '@/types'

type CardViewProps = {
    card: Card
    width: number
}

export function CardView({ card, width }: CardViewProps) {
    if (card.type === 'collection') return <CollectionCard card={card} width={width} />
    if (card.type === 'battle') return <BattleCard card={card} width={width} />
    return <StudentCard card={card} width={width} />
}

function CollectionCard({ card, width }: CardViewProps) {
    return (
        <View
            style={[styles.card, {
                width,
                padding: width * 0.05,
                borderRadius: width * 0.06,
                backgroundColor: rarityColors[card.rarity],
            }]}
        >
            <View style={[styles.art, { borderRadius: width * 0.04 }]}>
                <Image source={getCardImage(card.image)} style={styles.artImage} resizeMode="cover" />
            </View>
            <View style={[styles.ribbon, { marginTop: -width * 0.08, borderRadius: width * 0.07 }]}>
                <Text style={[styles.ribbonText, { fontSize: width * 0.1 }]}>{card.name}</Text>
            </View>
            <View style={[styles.numberBox, { borderRadius: width * 0.04 }]}>
                <View style={styles.line} />
                <Text style={[styles.number, { fontSize: width * 0.075 }]}>{card.position_collection}</Text>
                <View style={styles.line} />
            </View>
        </View>
    )
}

function BattleCard({ card, width }: CardViewProps) {
    const frame = rarityColors[card.rarity]
    const label = [styles.battleLabel, { borderColor: frame, fontSize: width * 0.07 }]

    return (
        <View
            style={[styles.card, styles.battle, {
                width,
                padding: width * 0.04,
                borderRadius: width * 0.06,
                borderColor: frame,
            }]}
        >
            <View style={[StyleSheet.absoluteFill, styles.battleTint, { backgroundColor: frame }]} />
            <View style={[styles.art, { borderRadius: width * 0.04, borderWidth: 1, borderColor: frame }]}>
                <Image source={getCardImage(card.image)} style={styles.artImage} resizeMode="cover" />
                <Text style={[label, styles.battleNumber]}>N° {String(card.position_collection).padStart(3, '0')}</Text>
                <Text style={[label, styles.battleHp]}>PV {card.hp}</Text>
            </View>
        </View>
    )
}

function StudentCard({ card, width }: CardViewProps) {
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
            style={[styles.card, styles.student, {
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

function StudentArt({ card, blurRadius }: { card: Card, blurRadius?: number }) {
    if (card.avatar) return <AvatarView avatar={card.avatar} blurRadius={blurRadius} />
    return <Image source={getCardImage(card.image)} style={styles.artImage} resizeMode="contain" blurRadius={blurRadius} />
}

const styles = StyleSheet.create({
    card: {
        aspectRatio: 2 / 3,
        overflow: 'hidden',
    },
    art: {
        flex: 1,
        overflow: 'hidden',
        backgroundColor: '#0d1b2a',
    },
    artImage: {
        width: '100%',
        height: '100%',
    },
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
    numberBox: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingVertical: 4,
        paddingHorizontal: 8,
        backgroundColor: '#f3f3f3',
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
    battle: {
        borderWidth: 2,
        backgroundColor: '#1a1030',
    },
    battleTint: {
        opacity: 0.45,
    },
    battleLabel: {
        position: 'absolute',
        top: 4,
        paddingVertical: 2,
        paddingHorizontal: 6,
        borderWidth: 1,
        backgroundColor: 'rgba(20, 10, 40, 0.85)',
        color: '#fff',
        fontFamily: fonts.bold,
    },
    battleNumber: {
        left: 4,
        borderTopLeftRadius: 4,
        borderBottomRightRadius: 6,
    },
    battleHp: {
        right: 4,
        borderTopRightRadius: 4,
        borderBottomLeftRadius: 6,
    },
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
