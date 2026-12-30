import { useState } from 'react'
import { KeyboardAvoidingView, ScrollView, StyleSheet, Text } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Button } from '@/components/Button'
import { FormField } from '@/components/FormField'
import { Panel } from '@/components/Panel'
import { useSession } from '@/context/SessionContext'
import { colors } from '@/theme'

export default function LoginScreen() {
    const { signIn } = useSession()
    const insets = useSafeAreaInsets()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [sending, setSending] = useState(false)

    const handleSubmit = async () => {
        if (sending) return
        if (!email.trim() || !password) {
            setError('Email et mot de passe requis')
            return
        }
        setError('')
        setSending(true)
        try {
            await signIn(email, password)
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur inconnue')
            setSending(false)
        }
    }

    return (
        <KeyboardAvoidingView style={styles.screen} behavior="padding">
            <ScrollView
                contentContainerStyle={[
                    styles.content,
                    { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
                ]}
                keyboardShouldPersistTaps="handled"
            >
                <Text style={styles.title}>Studex</Text>
                <Panel title="Connexion">
                    <FormField
                        label="Email"
                        value={email}
                        onChangeText={setEmail}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoCorrect={false}
                        autoComplete="email"
                    />
                    <FormField
                        label="Mot de passe"
                        isPassword
                        value={password}
                        onChangeText={setPassword}
                        autoCapitalize="none"
                        autoCorrect={false}
                        autoComplete="current-password"
                        returnKeyType="go"
                        onSubmitEditing={handleSubmit}
                    />
                    {error !== '' && <Text style={styles.error} accessibilityRole="alert">{error}</Text>}
                    <Button label={sending ? 'Connexion…' : 'Se connecter'} onPress={handleSubmit} disabled={sending} />
                </Panel>
            </ScrollView>
        </KeyboardAvoidingView>
    )
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: colors.background,
    },
    content: {
        flexGrow: 1,
        justifyContent: 'center',
        gap: 48,
        paddingHorizontal: 20,
    },
    title: {
        color: '#fff',
        fontSize: 56,
        fontWeight: '800',
        textAlign: 'center',
    },
    error: {
        paddingVertical: 8,
        paddingHorizontal: 14,
        borderWidth: 1,
        borderColor: colors.errorBorder,
        borderRadius: 12,
        backgroundColor: colors.errorBackground,
        color: colors.errorText,
        fontWeight: '700',
    },
})
