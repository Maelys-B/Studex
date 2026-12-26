import assert from 'node:assert/strict'
import { test } from 'node:test'
import { RateLimiter } from './rateLimiter.js'

test('laisse passer jusqu\'à la limite', () => {
    const limiter = new RateLimiter(3, 1000)
    for (let i = 0; i < 3; i++) assert.equal(limiter.check(0), 'allow')
})

test('avertit une seule fois puis ignore en silence', () => {
    const limiter = new RateLimiter(2, 1000)
    limiter.check(0)
    limiter.check(0)
    assert.equal(limiter.check(0), 'warn')
    assert.equal(limiter.check(0), 'drop')
    assert.equal(limiter.check(0), 'drop')
})

test('coupe la connexion au triple de la limite', () => {
    const limiter = new RateLimiter(2, 1000)
    for (let i = 0; i < 6; i++) limiter.check(0)
    assert.equal(limiter.check(0), 'close')
})

test('repart à zéro quand la fenêtre est passée', () => {
    const limiter = new RateLimiter(1, 1000)
    limiter.check(0)
    assert.equal(limiter.check(500), 'warn')
    assert.equal(limiter.check(1000), 'allow')
})
