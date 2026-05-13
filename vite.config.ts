import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(async () => {
  const plugins = [vue(), tailwindcss()]

  try {
    // @ts-ignore Optional dev dependency.
    const { default: vueDevTools } = await import('vite-plugin-vue-devtools')
    plugins.push(vueDevTools())
  } catch {
    // Keep dev/build working when vite-plugin-vue-devtools is not installed.
  }

  return {
    plugins,
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      },
    },
    build: {
      chunkSizeWarningLimit: 650,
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
              if (id.includes('vue-router') || id.includes('/vue/') || id.includes('/pinia/')) {
                return 'vue-core';
              }
              if (id.includes('/axios/')) {
                return 'network';
              }
              return 'vendor';
            }
          },
        },
      },
      sourcemap: false,
    },
    server: {
      host: true, // allows access from network
      allowedHosts: [
        'verified-mullet-simply.ngrok-free.app', // your allowed host
      ],
    },
  }
})
