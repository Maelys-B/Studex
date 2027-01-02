import { useEffect, useState } from 'react'
import { fetchAbuses } from '../services/adminApi'
import type { AbuseKind, AbuseRow } from '../services/adminApi'

type AbuseSectionInfo = {
    kind: AbuseKind,
    title: string,
    hint: string
}

const SECTIONS: AbuseSectionInfo[] = [
    {
        kind: 'websocket_flood',
        title: 'Abus de messages WebSocket',
        hint: 'Joueurs qui ont envoyé trop de messages au serveur de combat au moins 3 fois dans la même semaine. Chaque ligne compte un jour d\'abus : plus le nombre est haut, plus le joueur récidive.'
    }
]

const formatDate = (iso: string) =>
    new Date(iso).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })

export function AbuseSection() {
    const [rows, setRows] = useState<AbuseRow[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        fetchAbuses()
            .then(setRows)
            .catch(err => setError(err.message))
            .finally(() => setLoading(false))
    }, [])

    return (
        <>
            {SECTIONS.map(section => {
                const list = rows.filter(row => row.kind === section.kind)
                return (
                    <section className="moderation__section" key={section.kind}>
                        <h2 className="moderation__heading">{section.title}</h2>
                        <p className="moderation__hint">{section.hint}</p>
                        {error && <p className="page-error">{error}</p>}

                        {!error && !loading && list.length === 0 && (
                            <div className="holo-panel holo-panel--glass moderation__empty">
                                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>
                                <p>Aucun abus signalé.</p>
                            </div>
                        )}

                        {list.length > 0 && (
                            <div className="holo-panel holo-panel--glass moderation__abuses">
                                <table className="moderation__table">
                                    <thead>
                                        <tr>
                                            <th>Joueur</th>
                                            <th>Nombre d'abus</th>
                                            <th>Dernier abus</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {list.map(row => (
                                            <tr key={`${row.userId}-${row.kind}`}>
                                                <td>{row.username}</td>
                                                <td><span className="holo-panel__count">{row.count}</span></td>
                                                <td>{formatDate(row.lastAt)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                )
            })}
        </>
    )
}
