import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { colors, fonts } from '@/theme'

type PanelProps = {
    title: string
    children: ReactNode
}

export function Panel({ title, children }: PanelProps) {
    return (
        <View style={styles.panel}>
            <View style={styles.innerBorder} pointerEvents="none" />
            <View style={styles.legend}>
                <Text style={styles.title} accessibilityRole="header">{title}</Text>
            </View>
            {children}
        </View>
    )
}

const styles = StyleSheet.create({
    panel: {
        gap: 16,
        paddingTop: 36,
        paddingHorizontal: 24,
        paddingBottom: 28,
        borderWidth: 1,
        borderColor: colors.panelBorder,
        borderRadius: 14,
        backgroundColor: colors.panel,
        boxShadow: '0 8px 20px rgba(0, 0, 0, 0.35)',
    },
    innerBorder: {
        position: 'absolute',
        top: 5,
        right: 5,
        bottom: 5,
        left: 5,
        borderWidth: 1,
        borderColor: colors.panelInnerBorder,
        borderRadius: 9,
    },
    legend: {
        position: 'absolute',
        top: -17,
        left: 16,
        paddingVertical: 4,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderColor: colors.accent,
        borderRadius: 999,
        backgroundColor: colors.navy,
        boxShadow: '0 2px 0 rgba(19, 31, 61, 1)',
    },
    title: {
        color: colors.cream,
        fontFamily: fonts.bold,
        fontSize: 16,
    },
})
