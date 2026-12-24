import {useState} from 'react'
import {forgotPassword} from '../services/authService'

type ForgotPasswordFormProps = {
    onGoToLogin: () => void,
}

export function ForgotPasswordForm({ onGoToLogin }: ForgotPasswordFormProps) {
    const [email, setEmail] = useState('')
    const [sending, setSending] = useState(false)
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setSending(true)
        setError('')

        try {
            setMessage(await forgotPassword(email))
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message)
            }
        } finally {
            setSending(false)
        }
    }

    if (message) {
        return (
            <section className="holo-panel holo-panel--glass auth-form">
                <h2 className="holo-panel__legend">
                    <svg className="holo-panel__icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>
                    <span>Vérifie ta boîte mail</span>
                </h2>

                <p className="auth-form__info" role="status">{message}</p>
                <p className="auth-form__hint">Le lien est valable 1 h. Pense à regarder dans les indésirables.</p>

                <button className="holo-btn auth-form__submit" type="button" onClick={onGoToLogin}>Retour à la connexion</button>
            </section>
        )
    }

    return (
        <form className="holo-panel holo-panel--glass auth-form" onSubmit={handleSubmit}>
            <h2 className="holo-panel__legend">
                <svg className="holo-panel__icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
                <span>Mot de passe oublié</span>
            </h2>

            <div className="auth-form__field">
                <label htmlFor="forgot-email">Adresse e-mail de ton compte</label>
                <input
                    id="forgot-email"
                    className="holo-input"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
            </div>

            {error && <p className="auth-form__error" role="alert">{error}</p>}

            <button className="holo-btn auth-form__submit" type="submit" disabled={sending}>
                {sending ? 'Envoi…' : 'Recevoir un lien'}
            </button>
            <button className="auth-form__switch" type="button" onClick={onGoToLogin}>Retour à la connexion</button>
        </form>
    )
}
