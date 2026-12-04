import type { BattleEvent, PlayerView } from '@shared/type'

type BattleResultProps = {
    view: PlayerView,
    events: BattleEvent[],
    opponentName: string,
    onReplay: () => void
}

const TITLES = {
    win: 'Victoire !',
    loss: 'Défaite',
    draw: 'Égalité'
}

export function BattleResult({ view, events, opponentName, onReplay }: BattleResultProps) {
    const outcome = view.result === 'draw' ? 'draw' : view.result === view.you ? 'win' : 'loss'
    const forfeit = events.find(event => event.type === 'FORFEIT')

    const reason = forfeit
        ? forfeit.player === view.you ? 'Tu as abandonné.' : `${opponentName} a abandonné ou ne s'est pas reconnecté.`
        : view.turn >= view.maxTurns ? 'Limite de tours atteinte : départage aux KO, puis aux PV restants.' : 'Victoire aux KO.'

    return (
        <div className={`result result--${outcome}`} role="status">
            <h2 className="result__title">{TITLES[outcome]}</h2>
            <p>{reason}</p>
            <dl className="result__stats">
                <dt>KO infligés</dt>
                <dd>{view.me.knockouts} – {view.opponent.knockouts}</dd>
                <dt>Tours joués</dt>
                <dd>{view.turn}</dd>
            </dl>
            <button type="button" className="result__replay" onClick={onReplay}>Rejouer</button>
        </div>
    )
}