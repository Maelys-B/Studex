import assert from 'node:assert/strict'
import { test } from 'node:test'
import { hiddenUserIds, isBlockedBetween } from './blockLogic.js'

test('un joueur ne voit plus ceux qu’il bloque ni ceux qui le bloquent', () => {
    const links = [
        { blocker_id: 1, blocked_id: 2 },
        { blocker_id: 3, blocked_id: 1 },
        { blocker_id: 4, blocked_id: 5 },
    ]
    assert.deepEqual([...hiddenUserIds(1, links)].sort(), [2, 3])
})

test('un blocage dans les deux sens ne compte qu’une fois', () => {
    const links = [{ blocker_id: 1, blocked_id: 2 }, { blocker_id: 2, blocked_id: 1 }]
    assert.deepEqual([...hiddenUserIds(1, links)], [2])
})

test('le blocage vaut dans les deux sens', () => {
    const links = [{ blocker_id: 1, blocked_id: 2 }]
    assert.equal(isBlockedBetween(1, 2, links), true)
    assert.equal(isBlockedBetween(2, 1, links), true)
    assert.equal(isBlockedBetween(1, 3, links), false)
})
