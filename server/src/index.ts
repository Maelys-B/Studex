import express from 'express'
import cors from 'cors'
import 'dotenv/config' 
import { cardRouter } from './routes/card.routes.js'
import { boosterRouter } from './routes/booster.routes.js'
import { authRouter } from './routes/auth.routes.js'
import { collectionRouter } from './routes/collection.routes.js'
import { adminRouter } from './routes/admin.routes.js'
import { friendRouter } from './routes/friend.routes.js'
import { blockRouter } from './routes/block.routes.js'
import { profileRouter } from './routes/profile.routes.js'
import { reportRouter } from './routes/report.routes.js'
import { tradeRouter } from './routes/trade.routes.js'
import { notificationRouter } from './routes/notification.routes.js'
import { deckRouter } from './routes/deck.routes.js'
import { errorHandler } from './middleware/errorHandler.js'
import { sessionService } from './services/auth/session.service.js'
import { redis } from './lib/redis.js'
import { connections } from './realtime/connection.js'
import { startSocketServer } from './realtime/socketServer.js'
import { RoomManager } from './battle/roomManager.js'
import { DEFAULT_TIMINGS } from './battle/room.js'
import { MatchQueue } from './battle/matchQueue.js'
import { PendingMatches } from './battle/pendingMatches.js'
import { QUEUE_STATUS_MS, sendQueueStatus } from './battle/queueStatus.js'
import { createMessageHandler } from './realtime/messageHandler.js'
import { battleService } from './services/battle/battle.service.js'
import { presenceService } from './services/social/presence.service.js'
import { abuseService } from './services/moderation/abuse.service.js'
import { accountDeletionService } from './services/account/accountDeletion.service.js'
import type { ServerMessage } from './shared/protocol.js'
import { parseAllowedOrigins } from './lib/allowedOrigins.js'

const DELETION_CHECK_MS = 60 * 60 * 1000

const app = express()

app.use(cors({ origin: parseAllowedOrigins(process.env.APP_URL, process.env.CORS_ORIGINS) }))     
app.use(express.json())  

app.get('/api/health', (_req, res) => {
    res.json({ ok: true })
})

app.use('/api/cards', cardRouter)
app.use('/api/boosters', boosterRouter)
app.use('/api/auth', authRouter);
app.use('/api/collection', collectionRouter)
app.use('/api/admin', adminRouter)
app.use('/api/friends', friendRouter)
app.use('/api/blocks', blockRouter)
app.use('/api/profile', profileRouter)
app.use('/api/reports', reportRouter)
app.use('/api/trades', tradeRouter)
app.use('/api/notifications', notificationRouter)
app.use('/api/deck', deckRouter)

app.use(errorHandler)

const port = Number(process.env.PORT) || 3000

await redis.connect()
await battleService.closeInterruptedBattles()
await presenceService.reset()

const server = app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`)
})

const send = (userId: number, message: ServerMessage) => connections.send(userId, message)

const rooms = new RoomManager(send, record => {
    battleService.saveBattle(record)
        .then(() => battleService.untrackBattle(record.id))
        .catch(err => console.error('Combat non sauvegardé', err))
}, DEFAULT_TIMINGS, entry => {
    battleService.trackBattle(entry).catch(err => console.error('Combat non suivi dans Redis', err))
})

const pending = new PendingMatches({ createRoom: rooms.createRoom, send })

const queue = new MatchQueue({
    openMatch: pending.open,
    loadBot: mmr => battleService.loadBotForMmr(mmr),
    send
})
queue.start()
setInterval(() => sendQueueStatus(queue, send), QUEUE_STATUS_MS).unref()

function deleteDueAccounts() {
    accountDeletionService.deleteDueAccounts()
        .then(count => {
            if (count > 0) console.log(`Comptes supprimés après le délai : ${count}`)
        })
        .catch(err => console.error('Suppression des comptes non lancée', err))
}
deleteDueAccounts()
setInterval(deleteDueAccounts, DELETION_CHECK_MS).unref()

startSocketServer(server, connections, {
    authenticate: sessionService.authenticate,
    onConnect: userId => {
        rooms.connect(userId)
        presenceService.setOnline(userId).catch(err => console.error('Présence non enregistrée', err))
        abuseService.remainingBlock(userId)
            .then(remainingMs => {
                if (remainingMs > 0) send(userId, { type: 'BLOCKED', remainingMs })
            })
            .catch(err => console.error('Blocage non vérifié', err))
    },
    onMessage: createMessageHandler(rooms, queue, pending, send),
    onFlood: userId => {
        queue.leave(userId)
        abuseService.recordFlood(userId)
            .then(({ blockMs }) => send(userId, { type: 'BLOCKED', remainingMs: blockMs }))
            .catch(err => console.error('Infraction non enregistrée', err))
    },
    onDisconnect: userId => {
        queue.leave(userId)
        pending.cancel(userId)
        rooms.disconnect(userId)
        presenceService.setOffline(userId).catch(err => console.error('Présence non retirée', err))
    }
})


