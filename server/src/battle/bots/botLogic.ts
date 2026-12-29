import { TALENTS, type Talent } from '../../shared/talent.js'
import type { Ability, BattleCard, PlayerView } from '../../shared/type.js'

export function attackPower(ability: Ability, talent: Talent): number {
    return ability.value + (TALENTS[talent].attackBonus ?? 0)
}

export function shieldPower(ability: Ability, talent: Talent): number {
    return ability.value + (TALENTS[talent].defenseBonus ?? 0)
}

export function damageThrough(power: number, shield: number): number {
    return Math.max(0, power - Math.min(power, shield))
}

export type AbilityOption = {
    index: 0 | 1,
    ability: Ability,
    damage: number,
    shield: number,
}

export function affordableAbilities(view: PlayerView): AbilityOption[] {
    const { me, opponent } = view

    return me.active.abilities.flatMap((ability, slot): AbilityOption[] => {
        if (ability.cost > me.energy) return []
        const index = slot as 0 | 1

        if (ability.kind === 'defense') {
            return [{ index, ability, damage: 0, shield: shieldPower(ability, me.talent) }]
        }
        return [{ index, ability, damage: damageThrough(attackPower(ability, me.talent), opponent.shield), shield: 0 }]
    })
}

export function savingForAttack(view: PlayerView): boolean {
    const { me } = view
    return me.active.abilities.some(ability => ability.kind === 'attack' && ability.cost > me.energy)
}

export function incomingThreat(view: PlayerView): number {
    const { opponent } = view
    const energy = opponent.energy + 1

    return opponent.active.abilities.reduce((worst, ability) => {
        if (ability.kind !== 'attack' || ability.cost > energy) return worst
        return Math.max(worst, attackPower(ability, opponent.talent))
    }, 0)
}

export function killers(view: PlayerView): AbilityOption[] {
    return affordableAbilities(view)
        .filter(option => option.ability.kind === 'attack' && option.damage >= view.opponent.active.hp)
        .sort((a, b) => a.ability.cost - b.ability.cost)
}

export function sturdiest(cards: BattleCard[]): BattleCard | null {
    return cards.reduce<BattleCard | null>(
        (best, card) => (best === null || card.hp > best.hp ? card : best),
        null
    )
}

export function survivors(cards: BattleCard[], threat: number): BattleCard[] {
    return cards.filter(card => card.hp > threat)
}

export function bestGuard(view: PlayerView): AbilityOption | null {
    return affordableAbilities(view)
        .filter(option => option.ability.kind === 'defense')
        .reduce<AbilityOption | null>(
            (best, option) => (best === null || option.shield > best.shield ? option : best),
            null
        )
}

export function savesActive(guard: AbilityOption | null, view: PlayerView, threat: number): boolean {
    if (!guard) return false
    return threat - guard.shield < view.me.active.hp
}
