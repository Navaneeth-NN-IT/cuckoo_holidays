import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Proxy /api calls to the PHP backend during development
    proxy: {
      '/api': {
        target: 'http://localhost/cuckoo/backend/public',
        changeOrigin: true,
        rewrite: (path) => {
          // Rewrite /api/... to /index.php/api/... (keep /api)
          return '/index.php' + path
        }
      },
      '/uploads': {
        target: 'http://localhost/cuckoo/backend/public',
        changeOrigin: true
      },
      '/backend/public': {
        target: 'http://localhost/cuckoo',
        changeOrigin: true
      }
    }
  }
})
