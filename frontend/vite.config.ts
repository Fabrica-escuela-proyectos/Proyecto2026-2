import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// en desarrollo el navegador habla solo con Vite y el proxy reenvia /api al backend: asi no hace falta abrir CORS
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react()],
    server: {
      port: Number(env.FRONTEND_PORT ?? 5173),
      strictPort: true,
      proxy: {
        '/api': { target: env.API_PROXY_TARGET ?? 'http://localhost:8080', changeOrigin: true },
      },
    },
  }
})
