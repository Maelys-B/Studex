import type { LoggedAction, Participant } from '../../battle/room.js'

export function isNormalFinish(players: [Participant, Participant], actions: LoggedAction[]): boolean {
    const againstBot = players.some(player => player.kind === 'bot')
    const forfeited = actions.some(entry => entry.action.type === 'FORFEIT')
    return !(againstBot && forfeited)
}
