import { Image, StyleSheet, Text, View } from 'react-native'
import { cardStyles } from '@/components/cards/cardStyles'
import type { CardProps } from '@/components/cards/cardStyles'
import { getCardImage } from '@/services/cardImages'
import { fonts, rarityColors } from '@/theme'
import type { Attack } from '@/types'

export function BattleCard({ card, width, large }: CardProps) {
    const frame = rarityColors[card.rarity]
    const label = [styles.battleLabel, { borderColor: frame, fontSize: width * (large ? 0.05 : 0.07) }]

    return (
        <View
            style={[cardStyles.card, styles.battle, {
                width,
                padding: width * 0.04,
                borderRadius: width * 0.06,
                borderColor: frame,
            }]}
        >
            <View style={[StyleSheet.absoluteFill, styles.battleTint, { backgroundColor: frame }]} />
            <View style={[cardStyles.art, { borderRadius: width * 0.04, borderWidth: 1, borderColor: frame }]}>
                <Image source={getCardImage(card.image)} style={cardStyles.artImage} resizeMode="cover" />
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

const styles = StyleSheet.create({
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
})
