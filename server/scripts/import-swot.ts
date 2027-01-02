import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
    buildDomainList,
    normalizeDomain,
    pathToDomain,
    schoolNameFromFile,
    sqlString,
    type ImportedDomain,
} from '../src/services/auth/swotImportLogic.js'

const SPECIAL_FILES = new Set(['abused.txt', 'stoplist.txt', 'tlds.txt'])
const BATCH_SIZE = 1000
const OUTPUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'db', 'school-domains.sql')

async function readSchools(domainsDir: string) {
    const schools = new Map<string, string>()
    let skipped = 0
    const entries = await readdir(domainsDir, { recursive: true, withFileTypes: true })

    for (const entry of entries) {
        if (!entry.isFile() || !entry.name.endsWith('.txt')) continue
        const relative = path.relative(domainsDir, path.join(entry.parentPath, entry.name))
        if (SPECIAL_FILES.has(relative)) continue

        const domain = pathToDomain(relative)
        if (!domain) {
            skipped++
            continue
        }
        const content = await readFile(path.join(domainsDir, relative), 'utf8')
        schools.set(domain, schoolNameFromFile(content, domain))
    }

    return { schools, skipped }
}

async function readRefused(domainsDir: string) {
    const refused = new Set<string>()
    for (const file of ['stoplist.txt', 'abused.txt']) {
        const content = await readFile(path.join(domainsDir, file), 'utf8')
        for (const line of content.split(/\r?\n/)) {
            const domain = normalizeDomain(line)
            if (domain) refused.add(domain)
        }
    }
    return refused
}

function toSql(rows: ImportedDomain[], version: string): string {
    const header = [
        '-- Domaines d\'écoles reconnus à l\'inscription. Fichier généré par scripts/import-swot.ts : ne pas modifier à la main.',
        `-- Source : https://github.com/JetBrains/swot (version ${version}), généré le ${new Date().toISOString().slice(0, 10)}.`,
        '-- blocked = 1 : domaine refusé (stoplist et abused de swot, académies ac-*.fr).',
        '--',
        '-- The MIT License (MIT)',
        '-- Copyright (c) 2013 Lee Reilly',
        '-- Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated',
        '-- documentation files (the "Software"), to deal in the Software without restriction, including without limitation',
        '-- the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to',
        '-- permit persons to whom the Software is furnished to do so, subject to the following conditions:',
        '-- The above copyright notice and this permission notice shall be included in all copies or substantial portions of',
        '-- the Software.',
        '-- THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE',
        '-- WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR',
        '-- COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR',
        '-- OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.',
        '',
    ]

    const batches: string[] = []
    for (let i = 0; i < rows.length; i += BATCH_SIZE) {
        const values = rows
            .slice(i, i + BATCH_SIZE)
            .map(row => `    (${sqlString(row.domain)}, ${sqlString(row.school_name)}, ${row.blocked ? 1 : 0})`)
            .join(',\n')
        batches.push(
            `INSERT INTO school_domains (domain, school_name, blocked) VALUES\n${values}\n` +
                'ON DUPLICATE KEY UPDATE school_name = VALUES(school_name), blocked = VALUES(blocked);\n',
        )
    }

    return header.join('\n') + '\n' + batches.join('\n')
}

async function main() {
    const swotDir = process.argv[2]
    if (!swotDir) {
        console.error('Usage : npm run db:import-swot -- <dossier du dépôt swot cloné>')
        process.exit(1)
    }

    const domainsDir = path.join(swotDir, 'lib', 'domains')
    const version = (await readFile(path.join(swotDir, 'VERSION'), 'utf8').catch(() => 'inconnue')).trim()
    const { schools, skipped } = await readSchools(domainsDir)
    const refused = await readRefused(domainsDir)
    const rows = buildDomainList(schools, refused)

    await writeFile(OUTPUT, toSql(rows, version), 'utf8')

    const blocked = rows.filter(row => row.blocked).length
    console.log(`${rows.length} domaines écrits dans db/school-domains.sql (${rows.length - blocked} acceptés, ${blocked} bloqués, ${skipped} fichiers ignorés).`)
}

await main()
