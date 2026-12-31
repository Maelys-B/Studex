import { useState } from 'react'
import { ScrollView, StyleSheet, Text } from 'react-native'
import { MyCardPanel } from '@/components/profile/MyCardPanel'
import { Button } from '@/components/ui/Button'
import { Panel } from '@/components/ui/Panel'
import { useSession } from '@/context/SessionContext'
import { colors, fonts } from '@/theme'

export default function ProfileScreen() {
    const { user, signOut, refreshUser } = useSession()
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)

    const run = async (action: () => Promise<void>, failure: string) => {
        setError('')
        setBusy(true)
        try {
            await action()
        } catch {
            setError(failure)
        } finally {
            setBusy(false)
        }
    }

    return (
        <ScrollView contentContainerStyle={styles.content}>
            <MyCardPanel />
            <Panel title="Mon compte">
                {user ? (
                    <Text style={styles.username}>{user.username}</Text>
                ) : (
                    <>
                        <Text style={styles.unavailable}>Profil indisponible pour le moment.</Text>
                        <Button
                            label="Réessayer"
                            onPress={() => run(refreshUser, 'Impossible de joindre le serveur')}
                            disabled={busy}
                        />
                    </>
                )}
                {error !== '' && <Text style={styles.error} accessibilityRole="alert">{error}</Text>}
                <Button
                    label="Se déconnecter"
                    variant="secondary"
                    onPress={() => run(signOut, 'Déconnexion impossible, réessaie')}
                    disabled={busy}
                />
            </Panel>
        </ScrollView>
    )
}

const styles = StyleSheet.create({
    content: {
        gap: 40,
        paddingTop: 40,
        paddingHorizontal: 20,
        paddingBottom: 24,
    },
    username: {
        color: colors.cream,
        fontFamily: fonts.bold,
        fontSize: 24,
    },
    unavailable: {
        color: colors.textMuted,
        fontFamily: fonts.body,
        fontSize: 16,
    },
    error: {
        color: colors.errorText,
        fontFamily: fonts.bold,
    },
})
