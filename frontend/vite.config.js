import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // same origin, so the sameSite=strict refresh cookie just works
  server: { proxy: { '/api': 'http://localhost:3000' } },
})
