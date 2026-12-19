import '../assets/CoinToss.css'

type CoinTossProps = {
    youStart: boolean,
    opponentName: string
}

export function CoinToss({ youStart, opponentName }: CoinTossProps) {
    return (
        <div className="toss">
            <div className={`toss__coin toss__coin--${youStart ? 'you' : 'foe'}`} aria-hidden="true">
                <span className="toss__face toss__face--you">Toi</span>
                <span className="toss__face toss__face--foe">{opponentName}</span>
            </div>
            <p className="toss__text" role="status">
                {youStart ? 'Tu commences !' : `${opponentName} commence !`}
            </p>
        </div>
    )
}
