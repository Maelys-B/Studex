import { Pressable, StyleSheet, Text } from 'react-native'
import { useSession } from '@/context/SessionContext'
import { colors, fonts } from '@/theme'

export function LogoutButton() {
    const { signOut } = useSession()

    return (
        <Pressable
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}
            onPress={() => signOut().catch(() => undefined)}
            accessibilityRole="button"
        >
            <Text style={styles.label}>Se déconnecter</Text>
        </Pressable>
    )
}

const styles = StyleSheet.create({
    button: {
        minHeight: 44,
        justifyContent: 'center',
        paddingHorizontal: 12,
    },
    pressed: {
        opacity: 0.6,
    },
    label: {
        color: colors.accent,
        fontFamily: fonts.semiBold,
        fontSize: 14,
    },
})
