import { useState } from 'react'
import { ScrollView, StyleSheet, Text } from 'react-native'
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
            <Panel title="Profil">
                {user ? (
                    <>
                        <Text style={styles.username}>{user.username}</Text>
                        <Text style={styles.coins}>{user.coins} coins</Text>
                    </>
                ) : (
                    <>
                        <Text style={styles.coins}>Profil indisponible pour le moment.</Text>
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
        paddingTop: 40,
        paddingHorizontal: 20,
        paddingBottom: 24,
    },
    username: {
        color: colors.cream,
        fontFamily: fonts.bold,
        fontSize: 24,
    },
    coins: {
        color: colors.textMuted,
        fontFamily: fonts.body,
        fontSize: 16,
    },
    error: {
        color: colors.errorText,
        fontFamily: fonts.bold,
    },
})
