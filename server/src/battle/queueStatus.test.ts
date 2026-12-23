import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { ServerMessage } from '../shared/protocol.js'
import { sendQueueStatus } from './queueStatus.js'

function collect(waiting: number[]) {
    const sent: [number, ServerMessage][] = []
    sendQueueStatus({ waitingIds: () => waiting }, (userId, message) => sent.push([userId, message]))
    return sent
}

test('chaque joueur en file reçoit le nombre de joueurs en recherche, sans aucun nom', () => {
    assert.deepEqual(collect([1, 2, 3]), [
        [1, { type: 'QUEUE_STATUS', searching: 3 }],
        [2, { type: 'QUEUE_STATUS', searching: 3 }],
        [3, { type: 'QUEUE_STATUS', searching: 3 }],
    ])
})

test('personne n’est prévenu quand la file est vide', () => {
    assert.deepEqual(collect([]), [])
})
