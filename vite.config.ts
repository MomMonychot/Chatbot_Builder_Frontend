import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(async () => {
  const plugins = [vue(), tailwindcss()]

  try {
    // @ts-expect-error Optional dev dependency.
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
              if (id.includes('primevue') || id.includes('primeicons') || id.includes('@primeuix')) {
                return 'primevue'
              }
              if (id.includes('@tiptap')) {
                return 'editor'
              }
              if (id.includes('/firebase/')) {
                return 'firebase'
              }
              if (id.includes('sweetalert2')) {
                return 'dialogs'
              }
              if (id.includes('vue-router') || id.includes('/vue/') || id.includes('/pinia/')) {
                return 'vue-core'
              }
              if (id.includes('/axios/')) {
                return 'network'
              }
              return 'vendor'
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
