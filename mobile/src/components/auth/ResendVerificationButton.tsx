import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Message } from '@/components/ui/Message'
import { resendVerification } from '@/services/authApi'

export function ResendVerificationButton({ email }: { email: string }) {
    const [sending, setSending] = useState(false)
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')

    const handlePress = async () => {
        setMessage('')
        setError('')
        setSending(true)
        try {
            setMessage(await resendVerification(email))
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur inconnue')
        } finally {
            setSending(false)
        }
    }

    return (
        <>
            <Button
                label={sending ? 'Envoi…' : 'Renvoyer le mail'}
                variant="link"
                onPress={handlePress}
                disabled={sending}
            />
            {message !== '' && <Message variant="info">{message}</Message>}
            {error !== '' && <Message variant="error">{error}</Message>}
        </>
    )
}
