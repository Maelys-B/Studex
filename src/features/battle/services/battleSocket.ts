import type { ClientMessage, ServerMessage } from '@shared/protocol'

export type SocketStatus = 'connecting' | 'open' | 'closed' | 'replaced' | 'unauthorized'

type MessageListener = (message: ServerMessage) => void
type StatusListener = (status: SocketStatus) => void

const RETRY_DELAY_MS = [1000, 2000, 5000, 10000]

class BattleSocket {
    private socket: WebSocket | null = null
    private status: SocketStatus = 'closed'
    private stopped = true
    private retries = 0
    private retryTimer: number | undefined
    private messageListeners = new Set<MessageListener>()
    private statusListeners = new Set<StatusListener>()

    start() {
        if (!this.stopped) return
        this.stopped = false
        this.open()
    }

    stop() {
        this.stopped = true
        clearTimeout(this.retryTimer)
        this.socket?.close()
        this.socket = null
        this.setStatus('closed')
    }

    send(message: ClientMessage): boolean {
        if (this.status !== 'open' || !this.socket) return false
        this.socket.send(JSON.stringify(message))
        return true
    }

    getStatus() {
        return this.status
    }

    onMessage(listener: MessageListener) {
        this.messageListeners.add(listener)
        return () => {
            this.messageListeners.delete(listener)
        }
    }

    onStatus(listener: StatusListener) {
        this.statusListeners.add(listener)
        return () => {
            this.statusListeners.delete(listener)
        }
    }

    private open() {
        const token = localStorage.getItem('token')
        if (!token) {
            this.setStatus('unauthorized')
            return
        }

        this.setStatus('connecting')
        const protocol = location.protocol === 'https:' ? 'wss' : 'ws'
        const socket = new WebSocket(`${protocol}://${location.host}/ws`)
        this.socket = socket

        socket.onopen = () => {
            socket.send(JSON.stringify({ type: 'AUTH', token } satisfies ClientMessage))
        }

        socket.onmessage = event => {
            const message = JSON.parse(event.data) as ServerMessage
            if (message.type === 'AUTH_OK') {
                this.retries = 0
                this.setStatus('open')
            }
            if (message.type === 'REPLACED') this.setStatus('replaced')
            if (message.type === 'ERROR' && message.code === 'UNAUTHORIZED') this.setStatus('unauthorized')
            this.messageListeners.forEach(listener => listener(message))
        }

        socket.onclose = () => {
            if (this.socket !== socket) return
            this.socket = null
            if (this.stopped || this.status === 'replaced' || this.status === 'unauthorized') return

            this.setStatus('connecting')
            const delay = RETRY_DELAY_MS[Math.min(this.retries, RETRY_DELAY_MS.length - 1)]
            this.retries++
            this.retryTimer = window.setTimeout(() => this.open(), delay)
        }
    }

    private setStatus(status: SocketStatus) {
        this.status = status
        this.statusListeners.forEach(listener => listener(status))
    }
}

export const battleSocket = new BattleSocket()