import { useEffect, useState } from 'react'
import type { SimulationJob, SimulationRequest } from '@shared/simulator'
import { simulatorApi } from './api'

const POLL_MS = 500

export function useSimulation() {
  const [job, setJob] = useState<SimulationJob | null>(null)
  const [request, setRequest] = useState<SimulationRequest | null>(null)
  const [error, setError] = useState('')

  const runningId = job?.status === 'running' ? job.id : null

  useEffect(() => {
    if (!runningId) return
    const stop = () => simulatorApi.abandon(runningId)
    window.addEventListener('pagehide', stop)
    return () => window.removeEventListener('pagehide', stop)
  }, [runningId])

  async function start(next: SimulationRequest) {
    setError('')
    try {
      let current = await simulatorApi.start(next)
      setRequest(next)
      setJob(current)

      while (current.status === 'running') {
        await new Promise(resolve => setTimeout(resolve, POLL_MS))
        current = await simulatorApi.job(current.id)
        setJob(current)
      }

      if (current.error) setError(current.error)
    } catch (err) {
      setJob(null)
      setError(err instanceof Error ? err.message : 'Erreur')
    }
  }

  async function cancel() {
    if (!job) return
    try {
      await simulatorApi.cancel(job.id)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur')
    }
  }

  return { job, request, error, running: job?.status === 'running', start, cancel }
}

export type Simulation = ReturnType<typeof useSimulation>
