import { Pressable, StyleSheet, Text } from 'react-native'
import { colors, fonts } from '@/theme'

type ButtonProps = {
    label: string
    onPress: () => void
    variant?: 'primary' | 'secondary' | 'link'
    compact?: boolean
    disabled?: boolean
}

export function Button({ label, onPress, variant = 'primary', compact = false, disabled = false }: ButtonProps) {
    return (
        <Pressable
            style={({ pressed }) => [styles.button, styles[variant], compact && styles.compact, (pressed || disabled) && styles.dimmed]}
            onPress={onPress}
            disabled={disabled}
            accessibilityRole="button"
        >
            <Text style={[styles.label, variant !== 'primary' && styles.lightLabel, variant === 'link' && styles.linkLabel, compact && styles.compactLabel]}>{label}</Text>
        </Pressable>
    )
}

const styles = StyleSheet.create({
    button: {
        alignSelf: 'stretch',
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
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
    },
    secondary: {
        borderWidth: 1,
        borderColor: colors.panelBorder,
        backgroundColor: 'transparent',
    },
    link: {
        minHeight: 44,
        paddingHorizontal: 0,
    },
    compact: {
        minHeight: 44,
        paddingHorizontal: 12,
        borderWidth: 1,
    },
    dimmed: {
        opacity: 0.6,
    },
    label: {
        color: colors.background,
        fontFamily: fonts.bold,
        fontSize: 17,
        textAlign: 'center',
    },
    lightLabel: {
        color: colors.cream,
    },
    linkLabel: {
        fontFamily: fonts.semiBold,
        fontSize: 14,
        textDecorationLine: 'underline',
        textDecorationColor: colors.accent,
    },
    compactLabel: {
        fontSize: 14,
    },
})
