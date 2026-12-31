import { Pressable, StyleSheet, Text, View } from 'react-native'
import { countAvatarImages } from '@/services/cardImages'
import { colors, fonts } from '@/theme'
import type { Avatar } from '@/types'

type AvatarPart = Exclude<keyof Avatar, 'skin'>

const POSE_LABELS = ['Debout', 'Café', 'Ordinateur']

const PARTS: { key: AvatarPart, label: string, count: number }[] = [
    { key: 'pose', label: 'Pose', count: POSE_LABELS.length },
    { key: 'outfit', label: 'Tenue', count: 4 },
    { key: 'mouth', label: 'Bouche', count: countAvatarImages('mouth') },
    { key: 'eyes', label: 'Yeux', count: countAvatarImages('eyes') },
    { key: 'hair', label: 'Cheveux', count: countAvatarImages('hair') },
]

type AvatarPickerProps = {
    avatar: Avatar
    onChange: (changes: Partial<Avatar>) => void
}

export function AvatarPicker({ avatar, onChange }: AvatarPickerProps) {
    return PARTS.map(({ key, label, count }) => (
        <View key={key} style={styles.row}>
            <Text style={styles.label}>{label}</Text>
            <StepButton symbol="‹" label={`${label} : précédent`} onPress={() => onChange({ [key]: (avatar[key] - 1 + count) % count })} />
            <Text style={styles.value}>{key === 'pose' ? POSE_LABELS[avatar.pose] : `${avatar[key] + 1} / ${count}`}</Text>
            <StepButton symbol="›" label={`${label} : suivant`} onPress={() => onChange({ [key]: (avatar[key] + 1) % count })} />
        </View>
    ))
}

function StepButton({ symbol, label, onPress }: { symbol: string, label: string, onPress: () => void }) {
    return (
        <Pressable
            style={({ pressed }) => [styles.step, pressed && styles.pressed]}
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={label}
        >
            <Text style={styles.symbol}>{symbol}</Text>
        </Pressable>
    )
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    label: {
        flex: 1,
        color: colors.cream,
        fontFamily: fonts.bold,
        fontSize: 15,
    },
    value: {
        width: 84,
        color: colors.cream,
        fontFamily: fonts.semiBold,
        fontSize: 15,
        textAlign: 'center',
    },
    step: {
        width: 44,
        height: 44,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: colors.panelBorder,
        borderRadius: 22,
        backgroundColor: colors.background,
    },
    pressed: {
        opacity: 0.6,
    },
    symbol: {
        color: colors.accent,
        fontFamily: fonts.bold,
        fontSize: 24,
        lineHeight: 28,
    },
})
