import { useEffect } from 'react'
import '../assets/ConfirmModal.css'

type ConfirmModalProps = {
    title: string,
    message: string,
    confirmLabel: string,
    cancelLabel?: string,
    danger?: boolean,
    onConfirm: () => void,
    onCancel: () => void
}

export function ConfirmModal({
    title,
    message,
    confirmLabel,
    cancelLabel = 'Annuler',
    danger = false,
    onConfirm,
    onCancel
}: ConfirmModalProps) {
    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') return
            event.stopPropagation()
            onCancel()
        }
        window.addEventListener('keydown', onKeyDown, true)
        return () => window.removeEventListener('keydown', onKeyDown, true)
    }, [onCancel])

    return (
        <div className="confirm" onClick={onCancel}>
            <div
                className="confirm__box"
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="confirm-title"
                onClick={event => event.stopPropagation()}
            >
                <h2 id="confirm-title" className="confirm__title">{title}</h2>
                <p className="confirm__message">{message}</p>

                <div className="confirm__actions">
                    <button type="button" className="confirm__button confirm__cancel" onClick={onCancel}>
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        className={`confirm__button confirm__ok${danger ? ' confirm__ok--danger' : ''}`}
                        autoFocus
                        onClick={onConfirm}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    )
}
