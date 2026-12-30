import { Pressable, StyleSheet, Text } from 'react-native'
import { colors } from '@/theme'

type ButtonProps = {
    label: string
    onPress: () => void
    variant?: 'primary' | 'secondary' | 'link'
    disabled?: boolean
}

export function Button({ label, onPress, variant = 'primary', disabled = false }: ButtonProps) {
    return (
        <Pressable
            style={({ pressed }) => [styles.button, styles[variant], (pressed || disabled) && styles.dimmed]}
            onPress={onPress}
            disabled={disabled}
            accessibilityRole="button"
        >
            <Text style={[styles.label, variant !== 'primary' && styles.lightLabel, variant === 'link' && styles.linkLabel]}>{label}</Text>
        </Pressable>
    )
}

const styles = StyleSheet.create({
    button: {
        minHeight: 52,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 18,
        borderRadius: 999,
    },
    primary: {
        borderWidth: 3,
        borderColor: colors.cream,
        backgroundColor: colors.accent,
    },
    secondary: {
        borderWidth: 1,
        borderColor: colors.panelBorder,
        backgroundColor: 'transparent',
    },
    link: {
        minHeight: 44,
    },
    dimmed: {
        opacity: 0.6,
    },
    label: {
        color: colors.background,
        fontSize: 17,
        fontWeight: '700',
    },
    lightLabel: {
        color: colors.cream,
    },
    linkLabel: {
        fontSize: 15,
        fontWeight: '600',
        textAlign: 'center',
        textDecorationLine: 'underline',
        textDecorationColor: colors.accent,
    },
})
