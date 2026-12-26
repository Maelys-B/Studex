import { useEffect, useState } from 'react'
import type { ErrorCode } from '@shared/protocol'
import { isToastError } from '../services/toastErrors'
import '../assets/RateLimitToast.css'

const TOAST_MS = 4000

type RateLimitToastProps = {
    error: { code: ErrorCode, message: string } | null
}

export function RateLimitToast({ error }: RateLimitToastProps) {
    const [dismissed, setDismissed] = useState<RateLimitToastProps['error']>(null)
    const visible = error !== null && isToastError(error.code) && error !== dismissed

    useEffect(() => {
        if (!visible) return
        const timer = setTimeout(() => setDismissed(error), TOAST_MS)
        return () => clearTimeout(timer)
    }, [visible, error])

    if (!visible) return null

    return (
        <p className="rate-toast" role="alert">{error.message}</p>
    )
}
