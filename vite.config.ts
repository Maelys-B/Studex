import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const apiUrl = process.env.API_URL ?? 'http://localhost:3000'

export default defineConfig({
  plugins: [react()],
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
