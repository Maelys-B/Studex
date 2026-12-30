import { Pressable, StyleSheet, Text } from 'react-native'
import { colors } from '@/theme'

type ButtonProps = {
    label: string
    onPress: () => void
    disabled?: boolean
}

export function Button({ label, onPress, disabled = false }: ButtonProps) {
    return (
        <Pressable
            style={({ pressed }) => [styles.button, (pressed || disabled) && styles.dimmed]}
            onPress={onPress}
            disabled={disabled}
            accessibilityRole="button"
        >
            <Text style={styles.label}>{label}</Text>
        </Pressable>
    )
}

const styles = StyleSheet.create({
    button: {
        minHeight: 52,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 18,
        borderWidth: 3,
        borderColor: colors.cream,
        borderRadius: 999,
        backgroundColor: colors.accent,
    },
    dimmed: {
        opacity: 0.6,
    },
    label: {
        color: colors.background,
        fontSize: 17,
        fontWeight: '700',
    },
})
