import {useState} from 'react'
import {useSearchParams} from 'react-router'
import {AuthError, resetPassword} from '../services/authService'

type ResetPasswordPageProps = {
    onDone: () => void,
    onRequestNewLink: () => void,
}

export function ResetPasswordPage({ onDone, onRequestNewLink }: ResetPasswordPageProps) {
    const [searchParams] = useSearchParams()
    const token = searchParams.get('token') ?? ''
    const [password, setPassword] = useState('')
    const [confirmation, setConfirmation] = useState('')
    const [sending, setSending] = useState(false)
    const [error, setError] = useState(token ? '' : 'Lien incomplet. Ouvre le lien reçu par mail en entier, ou refais une demande.')
    const [linkUnusable, setLinkUnusable] = useState(!token)
    const [message, setMessage] = useState('')

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')

        if (password !== confirmation) {
            setError('Les deux mots de passe ne sont pas identiques.')
            return
        }

        setSending(true)
        try {
            setMessage(await resetPassword(token, password))
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message)
            }
            setLinkUnusable(err instanceof AuthError && (err.code === 'RESET_INVALID' || err.code === 'RESET_EXPIRED'))
        } finally {
            setSending(false)
        }
    }

    if (message) {
        return (
            <section className="holo-panel holo-panel--glass auth-form">
                <h2 className="holo-panel__legend">
                    <svg className="holo-panel__icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
                    <span>Mot de passe changé</span>
                </h2>

                <p className="auth-form__info" role="status">{message}</p>
                <p className="auth-form__hint">Tu as été déconnecté de tous tes appareils.</p>

                <button className="holo-btn auth-form__submit" type="button" onClick={onDone}>Se connecter</button>
            </section>
        )
    }

    if (linkUnusable) {
        return (
            <section className="holo-panel holo-panel--glass auth-form">
                <h2 className="holo-panel__legend">
                    <svg className="holo-panel__icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
                    <span>Nouveau mot de passe</span>
                </h2>

                <p className="auth-form__error" role="alert">{error}</p>

                <button className="holo-btn auth-form__submit" type="button" onClick={onRequestNewLink}>Refaire une demande</button>
                <button className="auth-form__switch" type="button" onClick={onDone}>Retour à la connexion</button>
            </section>
        )
    }

    return (
        <form className="holo-panel holo-panel--glass auth-form" onSubmit={handleSubmit}>
            <h2 className="holo-panel__legend">
                <svg className="holo-panel__icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
                <span>Nouveau mot de passe</span>
            </h2>

            <div className="auth-form__field">
                <label htmlFor="reset-password">Nouveau mot de passe</label>
                <input
                    id="reset-password"
                    className="holo-input"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
            </div>

            <div className="auth-form__field">
                <label htmlFor="reset-confirmation">Confirme le mot de passe</label>
                <input
                    id="reset-confirmation"
                    className="holo-input"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={confirmation}
                    onChange={(e) => setConfirmation(e.target.value)}
                />
            </div>

            {error && <p className="auth-form__error" role="alert">{error}</p>}

            <button className="holo-btn auth-form__submit" type="submit" disabled={sending}>
                {sending ? 'Envoi…' : 'Changer le mot de passe'}
            </button>
        </form>
    )
}
