import {useState} from 'react'
import {resendVerification} from '../services/authService'

type ResendVerificationButtonProps = {
    email: string,
}

export function ResendVerificationButton({ email }: ResendVerificationButtonProps) {
    const [sending, setSending] = useState(false)
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')

    const handleClick = async () => {
        setSending(true)
        setMessage('')
        setError('')

        try {
            setMessage(await resendVerification(email))
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message)
            }
        } finally {
            setSending(false)
        }
    }

    return (
        <>
            <button className="auth-form__switch" type="button" onClick={handleClick} disabled={sending || !email}>
                {sending ? 'Envoi…' : 'Renvoyer le mail'}
            </button>
            {message && <p className="auth-form__info" role="status">{message}</p>}
            {error && <p className="auth-form__error" role="alert">{error}</p>}
        </>
    )
}
