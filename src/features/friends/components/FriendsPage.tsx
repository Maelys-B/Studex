import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { answerRequest, blockUser, fetchBlocked, fetchFriends, fetchRequests, removeFriend, searchUsers, sendRequest, unblockUser } from '../services/friendsApi'
import type { BlockedUser, Friend, FriendRequest, SearchResult } from '../services/friendsApi'
import { RowMenu } from './RowMenu'
import { ReportModal } from '../../reports/components/ReportModal'
import { ConfirmModal } from '../../ui/components/ConfirmModal'
import { PageTitle } from '../../ui/components/PageTitle'
import { TradesPanel } from '../../trades/components/TradesPanel'
import { TradeOfferModal } from '../../trades/components/TradeOfferModal'
import '../assets/FriendsPage.css'

function Initial({ username }: { username: string }) {
    return <span className="friend-row__avatar" aria-hidden="true">{username.charAt(0).toUpperCase()}</span>
}

export function FriendsPage({ onBalanceChange }: { onBalanceChange: () => void }) {
    const [friends, setFriends] = useState<Friend[]>([])
    const [requests, setRequests] = useState<FriendRequest[]>([])
    const [blocked, setBlocked] = useState<BlockedUser[]>([])
    const [blockTarget, setBlockTarget] = useState<{ id: number, username: string } | null>(null)
    const [query, setQuery] = useState('')
    const [results, setResults] = useState<SearchResult[] | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [reportTarget, setReportTarget] = useState<{ id: number, username: string } | null>(null)
    const [tradePartner, setTradePartner] = useState<Friend | null>(null)
    const [tradesVersion, setTradesVersion] = useState(0)

    const safetyItems = (id: number, username: string) => [
        { label: 'Signaler', onSelect: () => setReportTarget({ id, username }) },
        { label: 'Bloquer', onSelect: () => setBlockTarget({ id, username }), danger: true },
    ]

    const reload = async () => {
        const [f, r, b] = await Promise.all([fetchFriends(), fetchRequests(), fetchBlocked()])
        setFriends(f)
        setRequests(r)
        setBlocked(b)
    }

    useEffect(() => {
        Promise.all([fetchFriends(), fetchRequests(), fetchBlocked()])
            .then(([f, r, b]) => {
                setFriends(f)
                setRequests(r)
                setBlocked(b)
            })
            .catch(err => setError(err.message))
    }, [])

    const run = async (action: () => Promise<unknown>) => {
        setError(null)
        try {
            await action()
            await reload()
            if (results) setResults(await searchUsers(query.trim()))
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erreur serveur')
        }
    }

    const onSearch = async (e: FormEvent) => {
        e.preventDefault()
        setError(null)
        try {
            setResults(await searchUsers(query.trim()))
        } catch (err) {
            setResults(null)
            setError(err instanceof Error ? err.message : 'Erreur serveur')
        }
    }

    return (
        <section className="page-shell friends">
            <PageTitle>Amis</PageTitle>
            {error && <p className="page-error">{error}</p>}

            <div className="friends__grid">
                <div className="friends__column">
                    <section className="holo-panel holo-panel--glass">
                        <h2 className="holo-panel__legend">
                            <svg className="holo-panel__icon" viewBox="0 0 24 24" aria-hidden="true">
                                <circle cx="11" cy="11" r="6" />
                                <path d="m20 20-4.5-4.5" />
                            </svg>
                            <span>Rechercher un joueur</span>
                        </h2>
                        <form className="friends__search" onSubmit={onSearch}>
                            <input
                                className="holo-input"
                                value={query}
                                onChange={e => setQuery(e.target.value)}
                                placeholder="Rechercher un pseudo"
                                maxLength={50}
                            />
                            <button className="holo-btn holo-btn--accept" type="submit">Rechercher</button>
                        </form>

                        {results && (
                            <ul className="friends__list">
                                {results.length === 0 && <li className="holo-panel__empty">Aucun joueur trouvé.</li>}
                                {results.map(r => (
                                    <li className="friend-row" key={r.id}>
                                        <Initial username={r.username} />
                                        <span className="friend-row__name">{r.username}</span>
                                        {r.relation === 'none' && (
                                            <button className="holo-btn holo-btn--accept" onClick={() => run(() => sendRequest(r.id))}>
                                                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                                                Ajouter
                                            </button>
                                        )}
                                        {r.relation === 'sent' && <span className="friend-row__tag">Demande envoyée</span>}
                                        {r.relation === 'received' && <span className="friend-row__tag friend-row__tag--received">T'a envoyé une demande</span>}
                                        {r.relation === 'friends' && <span className="friend-row__tag friend-row__tag--friends">Déjà ami</span>}
                                        <RowMenu label={`Plus d'actions pour ${r.username}`} items={safetyItems(r.id, r.username)} />
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>

                    <section className="holo-panel holo-panel--glass">
                        <h2 className="holo-panel__legend">
                            <svg className="holo-panel__icon" viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M4 6h16v12H4zM4 7l8 6 8-6" />
                            </svg>
                            <span>Demandes reçues</span>
                            <span className="holo-panel__count">{requests.length}</span>
                        </h2>
                        <ul className="friends__list">
                            {requests.length === 0 && <li className="holo-panel__empty">Aucune demande.</li>}
                            {requests.map(r => (
                                <li className="friend-row" key={r.id}>
                                    <Initial username={r.username} />
                                    <span className="friend-row__name">{r.username}</span>
                                    <div className="friend-row__actions">
                                        <button className="holo-btn holo-btn--accept" onClick={() => run(() => answerRequest(r.id, 'accepted'))}>
                                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10" /></svg>
                                            Accepter
                                        </button>
                                        <button className="holo-btn holo-btn--danger" onClick={() => run(() => answerRequest(r.id, 'rejected'))}>
                                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
                                            Refuser
                                        </button>
                                        <RowMenu label={`Plus d'actions pour ${r.username}`} items={safetyItems(r.userId, r.username)} />
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>

                <section className="holo-panel holo-panel--glass friends__mine">
                    <h2 className="holo-panel__legend">
                        <svg className="holo-panel__icon" viewBox="0 0 24 24" aria-hidden="true">
                            <circle cx="9" cy="8" r="3.5" />
                            <path d="M2.5 20c.8-4.500 12.200-4.500 13 0M16 4.500a3.500 3.500 0 0 1 0 7M18 15c2 .6 3.200 2.300 3.500 5" />
                        </svg>
                        <span>Mes amis</span>
                        <span className="holo-panel__count">{friends.length}</span>
                    </h2>
                    <ul className="friends__list">
                        {friends.length === 0 && <li className="holo-panel__empty">Pas encore d'amis.</li>}
                        {friends.map(f => (
                            <li className="friend-row" key={f.id}>
                                <Initial username={f.username} />
                                <span className="friend-row__name">{f.username}</span>
                                {f.online && <span className="friend-row__online">En ligne</span>}
                                <div className="friend-row__actions">
                                    <button className="holo-btn holo-btn--accept" onClick={() => setTradePartner(f)}>Échanger</button>
                                    <RowMenu
                                        label={`Plus d'actions pour ${f.username}`}
                                        items={[
                                            { label: 'Retirer des amis', onSelect: () => run(() => removeFriend(f.id)) },
                                            ...safetyItems(f.id, f.username),
                                        ]}
                                    />
                                </div>
                            </li>
                        ))}
                    </ul>
                </section>
            </div>

            <TradesPanel reloadKey={tradesVersion} onAccepted={onBalanceChange} />

            <section className="holo-panel holo-panel--glass friends__blocked">
                <h2 className="holo-panel__legend">
                    <svg className="holo-panel__icon" viewBox="0 0 24 24" aria-hidden="true">
                        <circle cx="12" cy="12" r="8" />
                        <path d="m6.5 6.5 11 11" />
                    </svg>
                    <span>Joueurs bloqués</span>
                    <span className="holo-panel__count">{blocked.length}</span>
                </h2>
                <ul className="friends__list">
                    {blocked.length === 0 && <li className="holo-panel__empty">Aucun joueur bloqué.</li>}
                    {blocked.map(b => (
                        <li className="friend-row" key={b.id}>
                            <Initial username={b.username} />
                            <span className="friend-row__name">{b.username}</span>
                            <button className="holo-btn holo-btn--ghost" onClick={() => run(() => unblockUser(b.id))}>Débloquer</button>
                        </li>
                    ))}
                </ul>
            </section>

            {tradePartner && (
                <TradeOfferModal
                    partner={tradePartner}
                    onClose={() => setTradePartner(null)}
                    onSent={() => {
                        setTradePartner(null)
                        setTradesVersion(version => version + 1)
                    }}
                />
            )}

            {blockTarget && (
                <ConfirmModal
                    title={`Bloquer ${blockTarget.username} ?`}
                    message="Vous ne serez plus amis, vos échanges en cours seront annulés et vous ne pourrez plus vous trouver ni vous affronter en partie classée. Cette personne ne recevra aucune notification. Tu pourras lever le blocage en bas de cette page."
                    confirmLabel="Bloquer"
                    danger
                    onCancel={() => setBlockTarget(null)}
                    onConfirm={() => {
                        const target = blockTarget
                        setBlockTarget(null)
                        void run(async () => {
                            await blockUser(target.id)
                            setTradesVersion(version => version + 1)
                        })
                    }}
                />
            )}

            {reportTarget && (
                <ReportModal
                    target={{ kind: 'user', id: reportTarget.id, name: reportTarget.username }}
                    onClose={() => setReportTarget(null)}
                />
            )}
        </section>
    )
}
