import '../assets/Notice.css'

type NoticeProps = {
    message: string,
    onClose: () => void
}

export function Notice({ message, onClose }: NoticeProps) {
    return (
        <div className="notice" role="status">
            <p className="notice__message">{message}</p>
            <button className="notice__close" type="button" aria-label="Fermer le message" onClick={onClose}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
        </div>
    )
}
