import type { ReactNode } from 'react'
import { StyleSheet, Text } from 'react-native'
import { colors, fonts } from '@/theme'

type MessageProps = {
    variant: 'info' | 'error'
    children: ReactNode
}

export function Message({ variant, children }: MessageProps) {
    return (
        <Text
            style={[styles.message, styles[variant]]}
            accessibilityRole={variant === 'error' ? 'alert' : undefined}
            accessibilityLiveRegion="polite"
        >
            {children}
        </Text>
    )
}

const styles = StyleSheet.create({
    message: {
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderWidth: 1,
        borderRadius: 12,
        fontFamily: fonts.body,
        lineHeight: 20,
    },
    info: {
        borderColor: colors.infoBorder,
        backgroundColor: colors.infoBackground,
        color: colors.cream,
    },
    error: {
        borderColor: colors.errorBorder,
        backgroundColor: colors.errorBackground,
        color: colors.errorText,
        fontFamily: fonts.bold,
    },
})
