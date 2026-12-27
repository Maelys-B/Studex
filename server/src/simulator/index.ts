import 'dotenv/config'
import express from 'express'
import { toBattleCards } from '../battle/setup.js'
import { BOTS } from '../battle/bots/index.js'
import { errorHandler } from '../middleware/errorHandler.js'
import { cardRepository } from '../repositories/card.repository.js'
import type { SimulatorCatalog } from '../shared/simulator.js'
import { JobRunner } from './jobRunner.js'
import { planSimulation, runReplay, toSimulatorCard } from './simulatorLogic.js'
import { toReplayRequest, toSimulationRequest } from './validation.js'

const app = express()
const runner = new JobRunner()

app.use(express.json())

async function loadCards() {
    const stored = await cardRepository.findBattleCards()
    const cards = toBattleCards(stored).sort((a, b) => a.id - b.id)
    const usable = new Set(cards.map(card => card.id))

    const details = new Map(stored.map(card => [card.id, {
        number: card.position_collection,
        descriptions: card.attacks.map(attack => attack.description ?? ''),
    }]))

    return { cards, details, ignored: stored.filter(card => !usable.has(card.id)).map(card => card.name) }
}

app.get('/api/health', (_req, res) => {
    res.json({ ok: true })
})

app.get('/api/simulator/catalog', async (_req, res) => {
    const { cards, details, ignored } = await loadCards()
    const catalog: SimulatorCatalog = {
        bots: [...BOTS.values()].map(({ id, name, mmr }) => ({ id, name, mmr })),
        cards: cards.map(card => ({ ...toSimulatorCard(card), ...details.get(card.id) })),
        ignored,
    }
    res.json(catalog)
})

app.post('/api/simulator/jobs', async (req, res) => {
    const request = toSimulationRequest(req.body)
    const { cards } = await loadCards()
    res.status(202).json(runner.start(planSimulation(cards, request)))
})

app.get('/api/simulator/jobs/:id', (req, res) => {
    res.json(runner.get(req.params.id))
})

app.delete('/api/simulator/jobs/:id', (req, res) => {
    res.json(runner.cancel(req.params.id))
})

app.post('/api/simulator/replay', async (req, res) => {
    const request = toReplayRequest(req.body)
    const { cards } = await loadCards()
    res.json(runReplay(cards, request))
})

app.use(errorHandler)

app.listen(Number(process.env.PORT) || 3001)
