import type { ServerMessage } from '../shared/protocol.js'

export const QUEUE_STATUS_MS = 2000

type WaitingList = { waitingIds(): number[] }

export function sendQueueStatus(queue: WaitingList, send: (userId: number, message: ServerMessage) => void) {
    const userIds = queue.waitingIds()
    for (const userId of userIds) {
        send(userId, { type: 'QUEUE_STATUS', searching: userIds.length })
    }
}
