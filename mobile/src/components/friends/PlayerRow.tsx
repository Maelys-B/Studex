import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { colors, fonts } from '@/theme'

type PlayerRowProps = {
    username: string
    aside?: ReactNode
    children?: ReactNode
}

export function PlayerRow({ username, aside, children }: PlayerRowProps) {
    return (
        <View style={styles.row}>
            <View style={styles.player}>
                <View style={styles.avatar} aria-hidden>
                    <Text style={styles.initial}>{username.charAt(0).toUpperCase()}</Text>
                </View>
                <Text style={styles.username} numberOfLines={1}>{username}</Text>
                {aside}
            </View>
            {children}
        </View>
    )
}

const styles = StyleSheet.create({
    row: {
        gap: 10,
        padding: 8,
        borderWidth: 1,
        borderColor: colors.panelInnerBorder,
        borderRadius: 18,
        backgroundColor: colors.infoBackground,
    },
    player: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    avatar: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 20,
        backgroundColor: colors.accent,
    },
    initial: {
        color: colors.background,
        fontFamily: fonts.bold,
        fontSize: 16,
    },
    username: {
        flex: 1,
        color: colors.cream,
        fontFamily: fonts.bold,
        fontSize: 16,
    },
})
