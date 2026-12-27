import { randomUUID } from 'node:crypto'
import { setTimeout as pause } from 'node:timers/promises'
import { HttpError } from '../errors/HttpError.js'
import type { SimulationJob } from '../shared/simulator.js'
import type { Plan } from './simulatorLogic.js'

const SLICE_MS = 50
const PAUSE_MS = 10

export class JobRunner {
    private job: SimulationJob | null = null

    start(plan: Plan): SimulationJob {
        if (this.job?.status === 'running') throw new HttpError(409, 'Une simulation est déjà en cours')

        const job: SimulationJob = { id: randomUUID(), status: 'running', progress: 0, error: null, result: null }
        this.job = job
        void this.execute(job, plan)
        return { ...job }
    }

    get(id: string): SimulationJob {
        if (this.job?.id !== id) throw new HttpError(404, 'Simulation introuvable')
        return { ...this.job }
    }

    cancel(id: string): SimulationJob {
        this.get(id)
        if (this.job?.status === 'running') this.job.status = 'cancelled'
        return this.get(id)
    }

    private async execute(job: SimulationJob, plan: Plan) {
        try {
            const steps = plan.run()
            let done = 0
            let pausedAt = Date.now()
            let step = steps.next()

            while (!step.done) {
                done++
                if (Date.now() - pausedAt >= SLICE_MS) {
                    job.progress = done / plan.totalSteps
                    await pause(PAUSE_MS)
                    pausedAt = Date.now()
                    if (job.status === 'cancelled') return
                }
                step = steps.next()
            }

            job.result = step.value
            job.progress = 1
            job.status = 'done'
        } catch (err) {
            console.error(err)
            job.status = 'error'
            job.error = 'La simulation a échoué, voir les logs de simulator-api'
        }
    }
}
