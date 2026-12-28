import type { BattleEvent, PlayerIndex } from '@shared/type'

export type CardEffect = {
    key: string,
    kind: 'damage' | 'absorbed' | 'shield',
    text: string,
    delay: number
}

export type BoardEffects = {
    cards: Record<string, CardEffect[]>,
    hit: string[],
    attacker: 'me' | 'opponent' | null,
    banner: string | null
}

const STEP = 0.35

export const effectKey = (player: PlayerIndex, cardId: number) => `${player}-${cardId}`

export function buildEffects(events: BattleEvent[], you: PlayerIndex, seq: number, spectatedNames?: [string, string]): BoardEffects {
    const effects: BoardEffects = { cards: {}, hit: [], attacker: null, banner: null }

    const add = (player: PlayerIndex, cardId: number, effect: Omit<CardEffect, 'key'>) => {
        const target = effectKey(player, cardId)
        const list = effects.cards[target] ?? []
        list.push({ ...effect, key: `${seq}-${target}-${list.length}` })
        effects.cards[target] = list
    }

    events.forEach((event, index) => {
        const delay = index * STEP
        switch (event.type) {
            case 'DAMAGE':
                effects.attacker = event.player === you ? 'opponent' : 'me'
                effects.hit.push(effectKey(event.player, event.cardId))
                if (event.absorbed > 0) add(event.player, event.cardId, { kind: 'absorbed', text: `🛡️ -${event.absorbed}`, delay })
                add(event.player, event.cardId, { kind: 'damage', text: `-${event.amount}`, delay })
                break
            case 'SHIELD':
                add(event.player, event.cardId, { kind: 'shield', text: `+${event.value} 🛡️`, delay })
                break
            case 'KO':
                effects.banner = spectatedNames
                    ? `${spectatedNames[event.player]} : carte KO !`
                    : event.player === you ? 'Ta carte est KO !' : 'Carte adverse KO !'
                break
        }
    })

    return effects
}
