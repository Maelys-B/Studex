import {useEffect, useRef, useState} from 'react'
import {useSearchParams} from 'react-router'
import {AuthError, verifyEmail} from '../services/authService'
import {ResendVerificationButton} from './ResendVerificationButton'

type VerifyEmailPageProps = {
    onVerified: () => void,
    onGoToLogin: () => void,
}

export function VerifyEmailPage({ onVerified, onGoToLogin }: VerifyEmailPageProps) {
    const [searchParams] = useSearchParams()
    const token = searchParams.get('token') ?? ''
    const [error, setError] = useState(token ? '' : 'Lien de confirmation incomplet. Ouvre le lien reçu par mail en entier.')
    const [canResend, setCanResend] = useState(!token)
    const [email, setEmail] = useState('')
    const started = useRef(false)

    useEffect(() => {
        if (!token || started.current) return
        started.current = true

        verifyEmail(token)
            .then(onVerified)
            .catch((err: unknown) => {
                setError(err instanceof Error ? err.message : 'Confirmation impossible')
                setCanResend(err instanceof AuthError && err.code !== undefined)
            })
    }, [token, onVerified])

    return (
        <section className="holo-panel holo-panel--glass auth-form">
            <h2 className="holo-panel__legend">
                <svg className="holo-panel__icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>
                <span>Confirmation de l'adresse</span>
            </h2>

            {!error && <p className="auth-form__info" role="status">Confirmation en cours…</p>}
            {error && <p className="auth-form__error" role="alert">{error}</p>}

            {canResend && (
                <>
                    <div className="auth-form__field">
                        <label htmlFor="verify-email">Ton adresse e-mail d'école, pour recevoir un nouveau lien</label>
                        <input
                            id="verify-email"
                            className="holo-input"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <ResendVerificationButton email={email} />
                </>
            )}

            {error && <button className="holo-btn auth-form__submit" type="button" onClick={onGoToLogin}>Aller à la connexion</button>}
        </section>
    )
}
