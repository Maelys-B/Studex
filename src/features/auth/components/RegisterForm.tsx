import {useState} from 'react'
import {register} from '../services/authService'
import type {RegisterResult} from '../types'
import {ResendVerificationButton} from './ResendVerificationButton'

type RegisterFormProps = {
    onGoToLogin: () => void,
}

export function RegisterForm({ onGoToLogin }: RegisterFormProps) {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [username, setUsername] = useState('')
    const [error, setError] = useState('')
    const [registered, setRegistered] = useState<RegisterResult | null>(null)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')

        try {
            setRegistered(await register({email, password, username}))
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message)
            }
        }
    }

    if (registered) {
        return (
            <section className="holo-panel holo-panel--glass auth-form">
                <h2 className="holo-panel__legend">
                    <svg className="holo-panel__icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>
                    <span>Vérifie ta boîte mail</span>
                </h2>

                <p className="auth-form__info">
                    Un lien de confirmation vient de partir à <strong>{registered.email}</strong>.
                </p>
                <p className="auth-form__hint">
                    Clique dessus dans les 24 h pour activer ton compte. Pense à regarder dans les indésirables.
                </p>

                <ResendVerificationButton email={registered.email} />
                <button className="holo-btn auth-form__submit" type="button" onClick={onGoToLogin}>Aller à la connexion</button>
            </section>
        )
    }

    return (
        <form className="holo-panel holo-panel--glass auth-form" onSubmit={handleSubmit}>
            <h2 className="holo-panel__legend">
                <svg className="holo-panel__icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="8" r="4" /><path d="M3 21c1-5 13-5 14 0M19 8v6M16 11h6" /></svg>
                <span>Inscription</span>
            </h2>

            <div className="auth-form__field">
                <label htmlFor="register-email">Adresse e-mail de ton école</label>
                <input
                    id="register-email"
                    className="holo-input"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
            </div>

            <div className="auth-form__field">
                <label htmlFor="register-password">Mot de passe</label>
                <input
                    id="register-password"
                    className="holo-input"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
            </div>

            <div className="auth-form__field">
                <label htmlFor="register-username">Pseudo</label>
                <input
                    id="register-username"
                    className="holo-input"
                    type="text"
                    autoComplete="username"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                />
            </div>

            {error && <p className="auth-form__error" role="alert">{error}</p>}

            <button className="holo-btn auth-form__submit" type="submit">Envoyer</button>
            <button className="auth-form__switch" type="button" onClick={onGoToLogin}>Déjà un compte ? Se connecter</button>
        </form>
    )
}
