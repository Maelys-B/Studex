import { BOT_LEVELS, closestBotLevel } from '../../shared/bots.js'
import type { ChooseAction } from '../room.js'
import { chooseExpertAction } from './expertBot.js'
import { chooseRandomAction } from './randomBot.js'
import { chooseTacticalAction } from './tacticalBot.js'
import { chooseVeteranAction } from './veteranBot.js'

export type BotProfile = {
    id: string,
    userId: number,
    name: string,
    mmr: number,
    chooseAction: ChooseAction
}

export function withMistakes(choose: ChooseAction, rate: number): ChooseAction {
    return (view, random) => (random() < rate ? chooseRandomAction(view, random) : choose(view, random))
}

const STRATEGIES: Record<string, ChooseAction> = {
    random: chooseRandomAction,
    apprenti: withMistakes(chooseTacticalAction, 0.35),
    stratege: chooseExpertAction,
    veteran: chooseVeteranAction,
}

const PROFILES: BotProfile[] = BOT_LEVELS.map((level, index) => ({
    id: level.id,
    userId: -(index + 1),
    name: level.name,
    mmr: level.mmr,
    chooseAction: STRATEGIES[level.id] ?? chooseRandomAction,
}))

export const BOTS = new Map<string, BotProfile>(PROFILES.map(profile => [profile.id, profile]))

export function botForMmr(mmr: number): BotProfile {
    const level = closestBotLevel(mmr)
    return BOTS.get(level.id) ?? PROFILES[0]
}
