import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import './simulator.css'
import SimulatorApp from './SimulatorApp.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SimulatorApp />
  </StrictMode>,
)
