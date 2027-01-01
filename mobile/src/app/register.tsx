import { useState } from 'react'
import { StyleSheet, Text } from 'react-native'
import { useRouter } from 'expo-router'
import { AuthScreen } from '@/components/auth/AuthScreen'
import { Button } from '@/components/ui/Button'
import { FormField } from '@/components/ui/FormField'
import { Message } from '@/components/ui/Message'
import { Panel } from '@/components/ui/Panel'
import { ResendVerificationButton } from '@/components/auth/ResendVerificationButton'
import { register } from '@/services/authApi'
import { colors, fonts } from '@/theme'

export default function RegisterScreen() {
    const router = useRouter()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [username, setUsername] = useState('')
    const [error, setError] = useState('')
    const [sending, setSending] = useState(false)
    const [registeredEmail, setRegisteredEmail] = useState('')

    const goToLogin = () => router.dismissTo('/login')

    const handleSubmit = async () => {
        if (sending) return
        if (!email.trim() || !password || !username.trim()) {
            setError('Tous les champs sont requis')
            return
        }
        setError('')
        setSending(true)
        try {
            setRegisteredEmail(await register(email, password, username))
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur inconnue')
        } finally {
            setSending(false)
        }
    }

    if (registeredEmail) {
        return (
            <AuthScreen>
                <Panel title="Vérifie ta boîte mail">
                    <Message variant="info">
                        Un lien de confirmation vient de partir à <Text style={styles.strong}>{registeredEmail}</Text>.
                    </Message>
                    <Text style={styles.hint}>
                        Clique dessus dans les 24 h pour activer ton compte, puis reviens ici te connecter. Pense à regarder dans les indésirables.
                    </Text>
                    <ResendVerificationButton email={registeredEmail} />
                    <Button label="Aller à la connexion" onPress={goToLogin} />
                </Panel>
            </AuthScreen>
        )
    }

    return (
        <AuthScreen>
            <Panel title="Inscription">
                <FormField
                    label="Adresse e-mail de ton école"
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
                    autoComplete="new-password"
                />
                <FormField
                    label="Pseudo"
                    value={username}
                    onChangeText={setUsername}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="off"
                    returnKeyType="go"
                    onSubmitEditing={handleSubmit}
                />
                {error !== '' && <Message variant="error">{error}</Message>}
                <Button label={sending ? 'Inscription…' : "S'inscrire"} onPress={handleSubmit} disabled={sending} />
                <Button label="Déjà un compte ? Se connecter" variant="link" onPress={goToLogin} />
            </Panel>
        </AuthScreen>
    )
}

const styles = StyleSheet.create({
    strong: {
        fontFamily: fonts.bold,
    },
    hint: {
        color: colors.cream,
        fontFamily: fonts.body,
        fontSize: 14,
        lineHeight: 20,
        opacity: 0.85,
    },
})
