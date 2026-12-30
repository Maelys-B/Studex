import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { colors } from '@/theme'

type PanelProps = {
    title: string
    children: ReactNode
}

export function Panel({ title, children }: PanelProps) {
    return (
        <View style={styles.panel}>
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
    },
    title: {
        color: colors.cream,
        fontSize: 16,
        fontWeight: '700',
    },
})
