import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
    buildDomainList,
    isAcademyDomain,
    normalizeDomain,
    pathToDomain,
    SCHOOL_NAME_MAX_LENGTH,
    schoolNameFromFile,
    sqlString,
} from './swotImportLogic.js'

test('le chemin d’un fichier swot se lit à l’envers pour donner le domaine', () => {
    assert.equal(pathToDomain('fr/univ-exemple.txt'), 'univ-exemple.fr')
    assert.equal(pathToDomain('fr/42exemple/student.txt'), 'student.42exemple.fr')
    assert.equal(pathToDomain('fr\\42exemple\\student.txt'), 'student.42exemple.fr')
})

test('un fichier qui n’est pas un .txt ou un domaine invalide est ignoré', () => {
    assert.equal(pathToDomain('fr/univ-exemple.md'), null)
    assert.equal(pathToDomain('fr/univ_exemple.txt'), null)
    assert.equal(normalizeDomain('  Univ-Exemple.FR '), 'univ-exemple.fr')
    assert.equal(normalizeDomain('fr'), null)
})

test('seules les académies en ac-*.fr sont reconnues comme académies', () => {
    assert.equal(isAcademyDomain('ac-exemple.fr'), true)
    assert.equal(isAcademyDomain('ac-nancy-metz.fr'), true)
    assert.equal(isAcademyDomain('ac-exemple.com'), false)
    assert.equal(isAcademyDomain('lycee.ac-exemple.fr'), false)
    assert.equal(isAcademyDomain('fac-exemple.fr'), false)
})

test('le nom de l’école est la première ligne du fichier, coupée à la taille de la colonne', () => {
    assert.equal(schoolNameFromFile('\uFEFFÉcole Exemple\r\nAutre nom\n', 'x.fr'), 'École Exemple')
    assert.equal(schoolNameFromFile('\n', 'ecole-exemple.fr'), 'ecole-exemple.fr')
    assert.equal(schoolNameFromFile('é'.repeat(200), 'x.fr').length, SCHOOL_NAME_MAX_LENGTH)
})

test('les domaines refusés par swot et les académies sont gardés mais bloqués', () => {
    const schools = new Map([
        ['ecole-exemple.fr', 'École Exemple'],
        ['ac-exemple.fr', 'Académie Exemple'],
        ['abus-exemple.fr', 'Abus Exemple'],
    ])
    const refused = new Set(['alumni.ecole-exemple.fr', 'abus-exemple.fr'])

    assert.deepEqual(buildDomainList(schools, refused), [
        { domain: 'abus-exemple.fr', school_name: 'Abus Exemple', blocked: true },
        { domain: 'ac-exemple.fr', school_name: 'Académie Exemple', blocked: true },
        { domain: 'alumni.ecole-exemple.fr', school_name: 'alumni.ecole-exemple.fr', blocked: true },
        { domain: 'ecole-exemple.fr', school_name: 'École Exemple', blocked: false },
    ])
})

test('une chaîne est échappée pour le SQL', () => {
    assert.equal(sqlString("École d'Exemple"), "'École d''Exemple'")
    assert.equal(sqlString('a\\b'), "'a\\\\b'")
})
