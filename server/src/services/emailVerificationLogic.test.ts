import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
    canResend,
    domainCandidates,
    emailDomain,
    hashToken,
    isExpired,
    pickSchool,
    RESEND_COOLDOWN_MS,
    VERIFICATION_TTL_MS,
    verificationExpiry,
} from './emailVerificationLogic.js'

test('le domaine est la partie après le @, en minuscules', () => {
    assert.equal(emailDomain('prenom.nom@Etu.Univ-Exemple.FR'), 'etu.univ-exemple.fr')
})

test('une adresse sans domaine valable ne donne aucun domaine', () => {
    assert.equal(emailDomain('sans-arobase'), null)
    assert.equal(emailDomain('@univ-exemple.fr'), null)
    assert.equal(emailDomain('a@localhost'), null)
    assert.equal(emailDomain('a@univ..fr'), null)
    assert.equal(emailDomain('a@-univ.fr'), null)
    assert.equal(emailDomain('a@univ_exemple.fr'), null)
})

test('un sous-domaine est cherché avec tous ses domaines parents, sans l’extension seule', () => {
    assert.deepEqual(domainCandidates('etu.univ-exemple.fr'), ['etu.univ-exemple.fr', 'univ-exemple.fr'])
    assert.deepEqual(domainCandidates('univ-exemple.fr'), ['univ-exemple.fr'])
})

test('l’école retenue est celle du domaine le plus précis', () => {
    const rows = [
        { domain: 'univ-exemple.fr', school_name: 'Université Exemple', blocked: false },
        { domain: 'iut.univ-exemple.fr', school_name: 'IUT Exemple', blocked: false },
    ]
    const candidates = domainCandidates('etu.iut.univ-exemple.fr')
    assert.equal(pickSchool(candidates, rows)?.school_name, 'IUT Exemple')
    assert.equal(pickSchool(domainCandidates('univ-exemple.fr'), rows)?.school_name, 'Université Exemple')
})

test('un domaine inconnu ne donne aucune école', () => {
    assert.equal(pickSchool(domainCandidates('gmail.com'), []), null)
})

test('un domaine bloqué refuse l’adresse, même sous une école acceptée', () => {
    const rows = [
        { domain: 'ecole-exemple.fr', school_name: 'École Exemple', blocked: false },
        { domain: 'alumni.ecole-exemple.fr', school_name: 'École Exemple', blocked: true },
    ]
    assert.equal(pickSchool(domainCandidates('alumni.ecole-exemple.fr'), rows), null)
    assert.equal(pickSchool(domainCandidates('promo.alumni.ecole-exemple.fr'), rows), null)
    assert.equal(pickSchool(domainCandidates('ecole-exemple.fr'), rows)?.school_name, 'École Exemple')
})

test('un domaine parent bloqué refuse aussi ses sous-domaines', () => {
    const rows = [{ domain: 'ac-exemple.fr', school_name: 'Académie Exemple', blocked: true }]
    assert.equal(pickSchool(domainCandidates('ac-exemple.fr'), rows), null)
    assert.equal(pickSchool(domainCandidates('lycee.ac-exemple.fr'), rows), null)
})

test('le hachage du jeton est stable et ne contient pas le jeton', () => {
    const hash = hashToken('jeton-secret')
    assert.equal(hash, hashToken('jeton-secret'))
    assert.notEqual(hash, hashToken('autre-jeton'))
    assert.match(hash, /^[0-9a-f]{64}$/)
    assert.equal(hash.includes('jeton-secret'), false)
})

test('le lien expire 24 h après l’envoi', () => {
    const sentAt = new Date('2026-12-22T10:00:00Z')
    const expiresAt = verificationExpiry(sentAt)
    assert.equal(expiresAt.getTime() - sentAt.getTime(), VERIFICATION_TTL_MS)
    assert.equal(isExpired(expiresAt, new Date(expiresAt.getTime() - 1)), false)
    assert.equal(isExpired(expiresAt, expiresAt), true)
})

test('le mail ne peut être renvoyé qu’après le délai d’attente', () => {
    const sentAt = new Date('2026-12-22T10:00:00Z')
    assert.equal(canResend(sentAt, new Date(sentAt.getTime() + RESEND_COOLDOWN_MS - 1)), false)
    assert.equal(canResend(sentAt, new Date(sentAt.getTime() + RESEND_COOLDOWN_MS)), true)
})
