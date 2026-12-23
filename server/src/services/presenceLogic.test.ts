import assert from 'node:assert/strict'
import { test } from 'node:test'
import { withPresence } from './presenceLogic.js'

test('chaque ami reçoit sa présence dans l’ordre', () => {
    const friends = [{ id: 1, username: 'a' }, { id: 2, username: 'b' }]
    assert.deepEqual(withPresence(friends, [false, true]), [
        { id: 1, username: 'a', online: false },
        { id: 2, username: 'b', online: true },
    ])
})

test('un ami sans réponse est hors ligne', () => {
    assert.deepEqual(withPresence([{ id: 1 }], []), [{ id: 1, online: false }])
})
