import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const apiUrl = process.env.API_URL ?? 'http://localhost:3000'

function simulatorHome(): Plugin {
  return {
    name: 'simulator-home',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (process.env.SIMULATOR === 'true' && req.url === '/') req.url = '/simulator.html'
        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), simulatorHome()],
  resolve: {
    alias: {
      '@shared': fileURLToPath(new URL('./server/src/shared', import.meta.url)),
    },
  },
  server: {
    proxy: { 
      '/api': apiUrl, 
      '/ws': { target: apiUrl.replace(/^http/, 'ws'), ws: true}, 
    },
  },
})
