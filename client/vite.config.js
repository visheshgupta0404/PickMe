import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// A separately hosted production frontend must not connect back to its own
// static host. Docker and local builds intentionally use same-origin defaults.
if (process.env.VERCEL_ENV === 'production') {
  let valid = false
  try {
    const backend = new URL(process.env.VITE_SERVER_URL)
    valid = backend.protocol === 'https:' && !backend.username && !backend.password && backend.pathname === '/' && !backend.search && !backend.hash
  } catch { /* Report configuration without exposing its value. */ }
  if (!valid) throw new Error('Set VITE_SERVER_URL to the HTTPS Render backend URL before a Vercel production deployment.')
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: { manualChunks: { react: ['react', 'react-dom', 'react-router-dom'], motion: ['framer-motion'], icons: ['lucide-react'] } }
    }
  },
  server: {
    port: 5173,
    host: true
  },
  // Local production-bundle smoke testing; public hosting uses nginx.conf.
  preview: {
    proxy: {
      '/api': 'http://127.0.0.1:5000',
      '/socket.io': { target: 'http://127.0.0.1:5000', ws: true },
    }
  }
})
