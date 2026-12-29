import type {
  Replay,
  ReplayRequest,
  SimulationJob,
  SimulationRequest,
  SimulatorCatalog,
} from '@shared/simulator'

async function call<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(`/api/simulator${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  const data: unknown = await response.json().catch(() => null)

  if (!response.ok || data === null) {
    const error = data !== null && typeof data === 'object' && 'error' in data ? String(data.error) : null
    throw new Error(error ?? 'Le serveur du simulateur ne répond pas')
  }

  return data as T
}

export const simulatorApi = {
  catalog: () => call<SimulatorCatalog>('/catalog'),
  start: (request: SimulationRequest) => call<SimulationJob>('/jobs', 'POST', request),
  job: (id: string) => call<SimulationJob>(`/jobs/${id}`),
  cancel: (id: string) => call<SimulationJob>(`/jobs/${id}`, 'DELETE'),
  abandon: (id: string) => { void fetch(`/api/simulator/jobs/${id}`, { method: 'DELETE', keepalive: true }) },
  replay: (request: ReplayRequest) => call<Replay>('/replay', 'POST', request),
}
