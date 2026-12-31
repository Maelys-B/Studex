import { useState } from 'react'
import type React from 'react'
import { deleteAccount } from '../services/profileService'
import { ConfirmModal } from '../../ui/components/ConfirmModal'
import { PasswordInput } from '../../ui/components/PasswordInput'
import '../assets/ProfilePage.css'

type DeleteAccountFormProps = {
    onDeleted: (deletionDate: string) => void
}

export function DeleteAccountForm({ onDeleted }: DeleteAccountFormProps) {
    const [password, setPassword] = useState('')
    const [confirming, setConfirming] = useState(false)
    const [sending, setSending] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setConfirming(true)
    }

    const handleConfirm = async () => {
        setConfirming(false)
        setSending(true)

        try {
            onDeleted(await deleteAccount(password))
        } catch (err) {
            if (err instanceof Error) {
                setError(err.message)
            }
            setSending(false)
        }
    }

    return (
        <>
            <form className="holo-panel holo-panel--glass profile-form" onSubmit={handleSubmit}>
                <h2 className="holo-panel__legend">
                    <svg className="holo-panel__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></svg>
                    <span>Supprimer mon compte</span>
                </h2>

                <p className="profile-form__text">
                    Ton compte, ta carte étudiante, ta collection et tes amis seront effacés dans 7 jours.
                    Pour annuler, il suffit de te reconnecter avant.
                </p>

                <div className="profile-form__field">
                    <label htmlFor="profile-delete-password">Mot de passe</label>
                    <PasswordInput id="profile-delete-password" autoComplete="current-password" value={password} onChange={setPassword} />
                </div>

                {error && <p className="profile-form__error" role="alert">{error}</p>}

                <button className="holo-btn holo-btn--danger profile-form__submit" type="submit" disabled={sending}>
                    Supprimer mon compte
                </button>
            </form>

            {confirming && (
                <ConfirmModal
                    title="Supprimer ton compte ?"
                    message="Tous tes appareils seront déconnectés. Sans reconnexion de ta part sous 7 jours, tout sera effacé définitivement."
                    confirmLabel="Supprimer"
                    danger
                    onConfirm={handleConfirm}
                    onCancel={() => setConfirming(false)}
                />
            )}
        </>
    )
}
