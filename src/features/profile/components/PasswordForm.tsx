import {updatePassword} from '../services/profileService'
import {useState} from 'react'
import type React from 'react';
import {PasswordInput} from '../../ui/components/PasswordInput'

type PasswordProps = {
    onUpdate: () => void,
}

export function PasswordForm({onUpdate}:PasswordProps){
    const [oldPassword, setOldPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [error, setError] = useState('')

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')

        try{
            await updatePassword({oldPassword, newPassword})
            onUpdate()
            setOldPassword('')
            setNewPassword('')
        } catch(err){
            if (err instanceof Error) {
                setError(err.message)
            }
        }
    }

    return (
        <form className="holo-panel holo-panel--glass profile-form" onSubmit={handleSubmit}>
            <h2 className="holo-panel__legend">
                <svg className="holo-panel__icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
                <span>Mot de passe</span>
            </h2>

            <div className="profile-form__field">
                <label htmlFor="profile-old-password">Ancien mot de passe</label>
                <PasswordInput id="profile-old-password" autoComplete="current-password" value={oldPassword} onChange={setOldPassword} />
            </div>

            <div className="profile-form__field">
                <label htmlFor="profile-new-password">Nouveau mot de passe</label>
                <PasswordInput id="profile-new-password" autoComplete="new-password" value={newPassword} onChange={setNewPassword} />
            </div>

            {error && <p className="profile-form__error" role="alert">{error}</p>}

            <button className="holo-btn holo-btn--accept profile-form__submit" type="submit">Enregistrer</button>
        </form>
    )
}
