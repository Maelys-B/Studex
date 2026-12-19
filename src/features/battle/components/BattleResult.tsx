import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import type { BattleCard, BattleEvent, PlayerView } from '@shared/type'
import { KOS_TO_WIN } from '@shared/rules'
import type { StudentCardView } from '@shared/protocol'
import { fetchMyCard, type MyCard } from '../../creation-card/services/cardApi'
import { StudentBadge } from './StudentBadge'
import { FighterCard } from './FighterCard'
import { ReportModal } from '../../reports/components/ReportModal'

type BattleResultProps = {
    view: PlayerView,
    events: BattleEvent[],
    opponentName: string,
    opponentIsBot: boolean,
    opponentCard: StudentCardView | null,
    onReplay: () => void
}

const TITLES = {
    win: 'Victoire !',
    loss: 'Défaite',
    draw: 'Égalité'
}

const SPARKS = Array.from({ length: 18 }, (_, index) => index)

function KoPips({ count }: { count: number }) {
    return (
        <div className="panel__ko" role="img" aria-label={`${count} KO sur ${KOS_TO_WIN}`}>
            {Array.from({ length: KOS_TO_WIN }, (_, index) => (
                <span key={index} className={`ko-pip${index < count ? ' ko-pip--filled' : ''}`} />
            ))}
        </div>
    )
}

export function BattleResult({ view, events, opponentName, opponentIsBot, opponentCard, onReplay }: BattleResultProps) {
    const [myCard, setMyCard] = useState<MyCard | null>(null)
    const [reporting, setReporting] = useState(false)
    const canReport = !opponentIsBot
    const outcome = view.result === 'draw' ? 'draw' : view.result === view.you ? 'win' : 'loss'
    const forfeit = events.find(event => event.type === 'FORFEIT')
    const survivors: BattleCard[] = [view.me.active, ...view.me.bench, ...view.me.reserve].filter(card => card.hp > 0)
    const hpLeft = survivors.reduce((sum, card) => sum + card.hp, 0)

    useEffect(() => {
        let active = true
        fetchMyCard()
            .then(result => {
                if (active) setMyCard(result)
            })
            .catch(() => {})
        return () => {
            active = false
        }
    }, [])

    const reason = forfeit
        ? forfeit.player === view.you ? 'Tu as abandonné.' : `${opponentName} a abandonné ou ne s'est pas reconnecté.`
        : view.turn >= view.maxTurns ? 'Limite de tours atteinte : départage aux KO, puis aux PV restants.' : 'Victoire aux KO.'

    return (
        <div className={`result result--${outcome}`} role="dialog" aria-modal="true" aria-labelledby="result-title">
            {outcome === 'win' && (
                <div className="result__sparks" aria-hidden="true">
                    {SPARKS.map(index => (
                        <span key={index} style={{ left: `${(index * 53) % 100}%`, animationDelay: `${(index % 6) * 0.25}s` }} />
                    ))}
                </div>
            )}

            {reporting && (
                <ReportModal
                    target={{ kind: 'user', id: view.opponent.userId, name: opponentName }}
                    onClose={() => setReporting(false)}
                />
            )}

            <div className="result__content">
                <h2 id="result-title" className="result__title">{TITLES[outcome]}</h2>
                <p className="result__reason">{reason}</p>

                <div className="result__versus">
                    <div className={`panel result__player${outcome === 'win' ? ' result__player--winner' : ''}`}>
                        <StudentBadge name="Toi" talent={view.me.talent} card={myCard} />
                        <KoPips count={view.me.knockouts} />
                    </div>
                    <span className="result__vs" aria-hidden="true">VS</span>
                    <div className={`panel result__player${outcome === 'loss' ? ' result__player--winner' : ''}`}>
                        {opponentIsBot && <span className="panel__bot">Bot</span>}
                        <StudentBadge name={opponentName} talent={view.opponent.talent} card={opponentCard} />
                        <KoPips count={view.opponent.knockouts} />
                    </div>
                </div>

                <dl className="result__stats">
                    <div>
                        <dt>KO infligés</dt>
                        <dd>{view.me.knockouts} – {view.opponent.knockouts}</dd>
                    </div>
                    <div>
                        <dt>Tours joués</dt>
                        <dd>{view.turn} / {view.maxTurns}</dd>
                    </div>
                    <div>
                        <dt>PV restants</dt>
                        <dd>{hpLeft}</dd>
                    </div>
                </dl>

                {survivors.length > 0 && (
                    <section className="result__survivors" aria-label="Tes cartes encore debout">
                        <h3>Tes cartes encore debout</h3>
                        <div className="result__cards">
                            {survivors.map(card => <FighterCard key={card.id} card={card} size="small" />)}
                        </div>
                    </section>
                )}

                <div className="result__buttons">
                    <button type="button" className="board__action board__action--primary" onClick={onReplay}>Rejouer</button>
                    <Link to="/" className="board__action">Retour à l'accueil</Link>
                </div>

                {canReport && (
                    <button type="button" className="panel__report" onClick={() => setReporting(true)}>
                        Signaler {opponentName}
                    </button>
                )}
            </div>
        </div>
    )
}
