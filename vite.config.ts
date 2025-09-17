import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  build: {
    sourcemap: true,
  },
  server: {
    headers: {
      'ngrok-skip-browser-warning': 'true',
    },
    host: true, // allows access from network
    allowedHosts: [
      'verified-mullet-simply.ngrok-free.app', // your allowed host
    ],
  },
})
