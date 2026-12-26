import type { ErrorCode } from '@shared/protocol'

const TOAST_CODES: ErrorCode[] = ['RATE_LIMITED', 'ACTION_BLOCKED']

export const isToastError = (code: ErrorCode) => TOAST_CODES.includes(code)
