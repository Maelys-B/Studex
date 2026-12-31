import { Image, StyleSheet, Text, View } from 'react-native'
import { AvatarView } from '@/components/AvatarView'
import { getCardImage } from '@/services/cardImages'
import { fonts, rarityColors } from '@/theme'
import type { Attack, Card } from '@/types'

type CardViewProps = {
    card: Card
    width: number
    large?: boolean
}

export function CardView({ card, width, large = false }: CardViewProps) {
    if (card.type === 'collection') return <CollectionCard card={card} width={width} large={large} />
    if (card.type === 'battle') return <BattleCard card={card} width={width} large={large} />
    if (large) return <LargeStudentCard card={card} width={width} />
    return <StudentCard card={card} width={width} />
}

function CollectionCard({ card, width, large }: CardViewProps) {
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

function BattleCard({ card, width, large }: CardViewProps) {
    const frame = rarityColors[card.rarity]
    const label = [styles.battleLabel, { borderColor: frame, fontSize: width * (large ? 0.05 : 0.07) }]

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
            {large && card.attacks?.map(attack => <AttackRow key={attack.name} attack={attack} frame={frame} width={width} />)}
        </View>
    )
}

function AttackRow({ attack, frame, width }: { attack: Attack, frame: string, width: number }) {
    const isDefense = attack.kind === 'defense'

    return (
        <View
            style={[styles.attack, {
                marginTop: width * 0.02,
                paddingVertical: width * 0.025,
                paddingHorizontal: width * 0.035,
                gap: width * 0.03,
                borderColor: frame,
                borderRadius: width * 0.03,
            }]}
        >
            <Text
                style={{ maxWidth: width * 0.17, fontSize: width * 0.05, lineHeight: width * 0.065 }}
                accessibilityLabel={`Coût : ${attack.cost} énergie`}
            >
                {'☕'.repeat(attack.cost)}
            </Text>
            <View style={styles.attackText}>
                <Text style={[styles.attackName, { fontSize: width * 0.075, lineHeight: width * 0.085 }]}>{attack.name}</Text>
                {attack.description ? (
                    <Text style={[styles.attackDescription, { fontSize: width * 0.04, lineHeight: width * 0.05 }]}>{attack.description}</Text>
                ) : null}
            </View>
            <Text
                style={[styles.attackName, { fontSize: width * 0.12, lineHeight: width * 0.14 }]}
                accessibilityLabel={`${isDefense ? 'Bouclier' : 'Dégâts'} ${attack.damage}`}
            >
                {isDefense && <Text style={{ fontSize: width * 0.065 }}>🛡️</Text>}
                {attack.damage}
            </Text>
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

function LargeStudentCard({ card, width }: CardViewProps) {
    const titleSize = width * Math.min(0.17, 0.88 / (card.name.length * 0.72))
    const border = width * 0.025
    const artWidth = width * (card.avatar ? 1.25 : 0.85)
    const artHeight = width * (card.avatar ? 1.25 : 1.275)

    return (
        <View
            style={[styles.card, {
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
    attack: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        backgroundColor: 'rgba(10, 5, 25, 0.75)',
    },
    attackText: {
        flex: 1,
    },
    attackName: {
        color: '#fff',
        fontFamily: fonts.handwritten,
    },
    attackDescription: {
        color: 'rgba(255, 255, 255, 0.85)',
        fontFamily: fonts.semiBold,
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
