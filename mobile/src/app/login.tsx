import { useState } from 'react'
import { useRouter } from 'expo-router'
import { AuthScreen } from '@/components/auth/AuthScreen'
import { Button } from '@/components/ui/Button'
import { FormField } from '@/components/ui/FormField'
import { Message } from '@/components/ui/Message'
import { Panel } from '@/components/ui/Panel'
import { ResendVerificationButton } from '@/components/auth/ResendVerificationButton'
import { useSession } from '@/context/SessionContext'
import { AuthError } from '@/services/authApi'

export default function LoginScreen() {
    const { signIn } = useSession()
    const router = useRouter()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [notVerified, setNotVerified] = useState(false)
    const [sending, setSending] = useState(false)

    const handleSubmit = async () => {
        if (sending) return
        setNotVerified(false)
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
            setNotVerified(err instanceof AuthError && err.code === 'EMAIL_NOT_VERIFIED')
            setSending(false)
        }
    }

    return (
        <AuthScreen>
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
                {error !== '' && <Message variant="error">{error}</Message>}
                {notVerified && <ResendVerificationButton email={email} />}
                <Button label={sending ? 'Connexion…' : 'Se connecter'} onPress={handleSubmit} disabled={sending} />
                <Button
                    label="Pas encore de compte ? S'inscrire"
                    variant="link"
                    onPress={() => router.push('/register')}
                />
            </Panel>
        </AuthScreen>
    )
}
