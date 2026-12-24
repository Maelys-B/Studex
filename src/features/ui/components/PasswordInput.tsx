import {useState} from 'react'
import '../assets/ui.css'

type PasswordInputProps = {
    id: string,
    value: string,
    onChange: (value: string) => void,
    autoComplete: 'current-password' | 'new-password',
}

export function PasswordInput({ id, value, onChange, autoComplete }: PasswordInputProps) {
    const [visible, setVisible] = useState(false)

    return (
        <div className="password-input">
            <input
                id={id}
                className="holo-input"
                type={visible ? 'text' : 'password'}
                autoComplete={autoComplete}
                required
                value={value}
                onChange={(e) => onChange(e.target.value)}
            />
            <button
                className="password-input__toggle"
                type="button"
                aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                aria-pressed={visible}
                aria-controls={id}
                onClick={() => setVisible(current => !current)}
            >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
                    <circle cx="12" cy="12" r="3" />
                    {visible && <path d="M4 4l16 16" />}
                </svg>
            </button>
        </div>
    )
}
