import { KOS_TO_WIN } from '../../shared/rules.js'
import type { Action, PlayerView } from '../../shared/type.js'
import { affordableAbilities, incomingThreat } from './botLogic.js'

const WIN = 10000
const KO = 1000

export type ExpertWeights = {
    guard: number,
    survive: number,
    tempo: number,
}

export const EXPERT_WEIGHTS: ExpertWeights = {
    guard: 0.2,
    survive: 220,
    tempo: 25,
}

export function scoreAction(view: PlayerView, action: Action, threat: number, weights: ExpertWeights = EXPERT_WEIGHTS): number {
    const { me, opponent } = view

    if (action.type === 'USE_ABILITY') {
        const option = affordableAbilities(view).find(candidate => candidate.index === action.index)
        if (!option) return -Infinity

        if (option.ability.kind === 'attack') {
            if (option.damage === 0) return -weights.tempo

            let score = Math.min(option.damage, opponent.active.hp)
            if (option.damage >= opponent.active.hp) {
                score += KO - option.ability.cost * 10
                if (me.knockouts + 1 >= KOS_TO_WIN) score += WIN
            }
            return score
        }

        let score = Math.min(option.shield, threat) * weights.guard
        if (threat >= me.active.hp && threat - option.shield < me.active.hp) score += weights.survive
        return score
    }

    if (action.type === 'SWITCH') {
        const target = me.bench.find(card => card.id === action.to)
        if (!target) return -Infinity

        let score = -weights.tempo
        if (threat >= me.active.hp && target.hp > threat) score += weights.survive * 0.8
        return score
    }

    if (action.type === 'CHOOSE_NEXT' || action.type === 'CHOOSE_BENCH') {
        const pool = action.type === 'CHOOSE_NEXT' ? [...me.bench, ...me.reserve] : me.reserve
        const card = pool.find(candidate => candidate.id === action.cardId)
        return card ? card.hp : -Infinity
    }

    const banked = me.active.abilities.some(
        ability => ability.kind === 'attack' && ability.cost > me.energy && ability.cost <= me.energy + 1
    )
    return banked ? -weights.tempo : -weights.tempo * 3
}

export function chooseExpertAction(view: PlayerView, random: () => number, weights: ExpertWeights = EXPERT_WEIGHTS): Action {
    const actions = view.legalActions
    if (actions.length === 0) throw new Error('Aucune action possible')

    const threat = incomingThreat(view)
    const scored = actions.map(action => ({ action, score: scoreAction(view, action, threat, weights) }))
    const best = Math.max(...scored.map(entry => entry.score))
    const top = scored.filter(entry => entry.score === best)

    return top[Math.floor(random() * top.length)].action
}
