import type { MatchQueue } from '../battle/matchQueue.js'
import type { PendingMatches } from '../battle/pendingMatches.js'
import type { RoomManager } from '../battle/roomManager.js'
import { BattleError } from '../errors/BattleError.js'
import { battleService } from '../services/battle.service.js'
import { blockService } from '../services/block.service.js'
import { abuseService } from '../services/abuse.service.js'
import { formatWait } from '../services/abusePenaltyLogic.js'
import type { ClientMessage, ServerMessage } from '../shared/protocol.js'

type Send = (userId: number, message: ServerMessage) => void

export function createMessageHandler(rooms: RoomManager, queue: MatchQueue, pending: PendingMatches, send: Send) {
    function busy(userId: number): boolean {
        if (!rooms.isBusy(userId) && !queue.has(userId) && !pending.has(userId)) return false
        send(userId, { type: 'ERROR', code: 'ALREADY_BUSY', message: 'Tu es déjà en combat ou dans la file' })
        return true
    }

    async function blocked(userId: number): Promise<boolean> {
        const wait = await abuseService.remainingBlock(userId).catch(err => {
            console.error('Blocage non vérifié', err)
            return 0
        })
        if (wait <= 0) return false
        send(userId, { type: 'ERROR', code: 'ACTION_BLOCKED', message: `Tu pourras relancer un combat dans ${formatWait(wait)}` })
        return true
    }

    function failed(userId: number, err: unknown) {
        if (err instanceof BattleError) {
            send(userId, { type: 'ERROR', code: err.code, message: err.message })
            return
        }
        console.error('Impossible de lancer le combat', err)
        send(userId, { type: 'ERROR', code: 'SERVER_ERROR', message: 'Erreur serveur' })
    }

    async function playBot(userId: number, botId: string) {
        if (busy(userId)) return
        if (await blocked(userId)) return

        try {
            const [player, bot] = await Promise.all([
                battleService.loadPlayer(userId),
                battleService.loadBot(botId),
            ])
            if (busy(userId)) return
            pending.open(player.fighter, bot, false)
        } catch (err) {
            failed(userId, err)
        }
    }

    async function joinQueue(userId: number) {
        if (busy(userId)) return
        if (await blocked(userId)) return

        try {
            const [{ fighter, mmr }, avoid] = await Promise.all([
                battleService.loadPlayer(userId),
                blockService.hiddenIds(userId),
            ])
            if (busy(userId)) return
            queue.join(userId, mmr, fighter, Date.now(), avoid)
        } catch (err) {
            failed(userId, err)
        }
    }

    return (userId: number, message: ClientMessage) => {
        switch (message.type) {
            case 'JOIN_QUEUE':
                void joinQueue(userId)
                break
            case 'LEAVE_QUEUE':
                if (!queue.leave(userId)) send(userId, { type: 'QUEUE_LEFT' })
                break
            case 'PLAY_BOT':
                void playBot(userId, message.botId)
                break
            case 'SET_LINEUP':
                pending.setLineup(userId, message.matchId, message.lineup)
                break
            case 'ACTION':
                rooms.play(userId, message.battleId, message.seq, message.action)
                break
            case 'FORFEIT':
                rooms.forfeit(userId, message.battleId)
                break
        }
    }
}
