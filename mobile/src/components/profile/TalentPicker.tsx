import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { getTalentImage } from '@/services/cardImages'
import { colors, fonts } from '@/theme'
import type { Talent } from '@/types'

const TALENTS: { id: Talent, label: string, description: string }[] = [
    { id: 'striker', label: 'Attaquant', description: '+10 dégâts sur toutes les attaques de ton équipe' },
    { id: 'guardian', label: 'Gardien', description: '+15 de bouclier sur toutes les défenses de ton équipe' },
    { id: 'energizer', label: 'Énergique', description: '+1 énergie au début du combat' },
]

type TalentPickerProps = {
    value: Talent | null
    onChange: (talent: Talent) => void
    disabled: boolean
}

export function TalentPicker({ value, onChange, disabled }: TalentPickerProps) {
    return TALENTS.map(({ id, label, description }) => {
        const selected = id === value
        return (
            <Pressable
                key={id}
                style={({ pressed }) => [styles.talent, selected && styles.selected, pressed && styles.pressed]}
                onPress={() => onChange(id)}
                disabled={disabled}
                accessibilityRole="radio"
                accessibilityLabel={`${label} : ${description}`}
                accessibilityState={{ checked: selected, disabled }}
            >
                <Image source={getTalentImage(id)} style={styles.icon} resizeMode="contain" />
                <View style={styles.text}>
                    <Text style={styles.label}>{label}</Text>
                    <Text style={styles.description}>{description}</Text>
                </View>
            </Pressable>
        )
    })
}

const styles = StyleSheet.create({
    talent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 12,
        borderWidth: 2,
        borderColor: colors.panelInnerBorder,
        borderRadius: 14,
        backgroundColor: colors.background,
    },
    selected: {
        borderColor: colors.accent,
        backgroundColor: colors.navy,
    },
    pressed: {
        opacity: 0.6,
    },
    icon: {
        width: 52,
        height: 52,
    },
    text: {
        flex: 1,
        gap: 2,
    },
    label: {
        color: colors.cream,
        fontFamily: fonts.bold,
        fontSize: 16,
    },
    description: {
        color: colors.textMuted,
        fontFamily: fonts.body,
        fontSize: 14,
        lineHeight: 19,
    },
})
