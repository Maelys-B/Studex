import type { Action, PlayerView } from '../../shared/type.js'
import { affordableAbilities, bestGuard, incomingThreat, killers, savesActive, savingForAttack, sturdiest, survivors } from './botLogic.js'

function pick<T>(items: T[], random: () => number): T {
    return items[Math.floor(random() * items.length)]
}

export function chooseTacticalAction(view: PlayerView, random: () => number): Action {
    const actions = view.legalActions
    if (actions.length === 0) throw new Error('Aucune action possible')

    if (view.phase === 'choose_next' || view.phase === 'choose_bench') {
        const pool = view.phase === 'choose_next' ? [...view.me.bench, ...view.me.reserve] : view.me.reserve
        const best = sturdiest(pool.filter(card => actions.some(action => 'cardId' in action && action.cardId === card.id)))
        const chosen = best && actions.find(action => 'cardId' in action && action.cardId === best.id)
        return chosen ?? pick(actions, random)
    }

    const finisher = killers(view)[0]
    if (finisher) return { type: 'USE_ABILITY', index: finisher.index }

    const threat = incomingThreat(view)
    const doomed = threat >= view.me.active.hp

    if (doomed) {
        const guard = bestGuard(view)
        if (savesActive(guard, view, threat) && guard) {
            return { type: 'USE_ABILITY', index: guard.index }
        }

        const switches = actions.filter(action => action.type === 'SWITCH')
        const safe = sturdiest(survivors(view.me.bench, threat))
        const target = safe && switches.find(action => action.to === safe.id)
        if (target) return target
    }

    const attacks = affordableAbilities(view).filter(option => option.ability.kind === 'attack')
    const strongest = attacks.reduce<typeof attacks[number] | null>(
        (best, option) => (best === null || option.damage > best.damage ? option : best),
        null
    )
    if (strongest && strongest.damage > 0) return { type: 'USE_ABILITY', index: strongest.index }

    if (savingForAttack(view)) return { type: 'PASS' }

    const guard = bestGuard(view)
    if (guard) return { type: 'USE_ABILITY', index: guard.index }

    const anyAbility = actions.filter(action => action.type === 'USE_ABILITY')
    if (anyAbility.length > 0) return pick(anyAbility, random)

    return { type: 'PASS' }
}
