import type { ReactNode } from 'react'
import '../assets/BattleBoard.css'
import '../assets/BattleStage.css'

export type StagePhase = 'zoom' | 'cards'

type BattleStageProps = {
    phase: StagePhase,
    children?: ReactNode
}

export function BattleStage({ phase, children }: BattleStageProps) {
    return (
        <div className={`board stage stage--${phase}`}>
            <div className="board__opponent-hand stage__ghost" />

            <aside className="panel board__turn stage__ghost" />

            <div className="stage__field">
                <div className="field">
                    <section className="field__half field__half--opponent">
                        <div className="field__bench">
                            <div className="slot slot--bench" />
                            <div className="slot slot--bench" />
                        </div>
                        <div className="field__active">
                            <div className="slot slot--active" />
                        </div>
                    </section>

                    <div className="field__center" />

                    <section className="field__half field__half--me">
                        <div className="field__active">
                            <div className="slot slot--active" />
                        </div>
                        <div className="field__bench">
                            <div className="slot slot--bench" />
                            <div className="slot slot--bench" />
                        </div>
                    </section>
                </div>
            </div>

            <div className="board__hand stage__ghost" />

            <div className="board__buttons stage__ghost" />

            {children}
        </div>
    )
}
