import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: false,
    // Sign-in and other API calls go to the Django backend (../carepulse-backend, port 8000).
    // Same origin for the browser, so the HttpOnly session cookies just work.
    proxy: {
      '/api/v1': {
        target: 'http://localhost:8000',
        changeOrigin: false,
      },
    },
  },
});
