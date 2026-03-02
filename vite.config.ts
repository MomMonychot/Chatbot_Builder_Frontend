import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
// import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    // vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('vuetify')) {
              return 'vuetify';
            }
            if (id.includes('@vueup/vue-quill')) {
              return 'quill';
            }
            return 'vendor';
          }
        },
      },
    },
    sourcemap: true,
  },
  server: {
    host: true, // allows access from network
    allowedHosts: [
      'verified-mullet-simply.ngrok-free.app', // your allowed host
    ],
  },
})
