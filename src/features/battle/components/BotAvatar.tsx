type BotAvatarProps = {
    id: string
}

export function BotAvatar({ id }: BotAvatarProps) {
    return (
        <span className={`bot-avatar bot-avatar--${id}`} aria-hidden="true">
            <svg viewBox="0 0 48 48" focusable="false">
                <path className="bot-avatar__antenna" d="M24 15V8" />
                <circle className="bot-avatar__bulb" cx="24" cy="6" r="3" />
                <rect className="bot-avatar__head" x="9" y="15" width="30" height="25" rx="9" />
                <circle className="bot-avatar__eye" cx="18.5" cy="26" r="3.4" />
                <circle className="bot-avatar__eye" cx="29.5" cy="26" r="3.4" />
                <path className="bot-avatar__mouth" d="M19 33.5h10" />
            </svg>
        </span>
    )
}
