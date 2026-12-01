import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'

const backendTarget = process.env.VITE_BACKEND_PROXY || 'http://localhost:8080'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    port: Number(process.env.VITE_PORT || 5173),
    proxy: {
      '/api': backendTarget,
      '/actuator': backendTarget,
      '/uploads': backendTarget,
    }
  }
})
