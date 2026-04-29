import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // expose on local network
    proxy: {
      '/api': {
        target: 'http://10.4.3.35:3000',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})
