import './assets/main.css'
import './styles/sweetalert-fsa.css'
import 'primeicons/primeicons.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'
import piniaPluginPersistedstate from 'pinia-plugin-persistedstate'
import PrimeVue from 'primevue/config'
import Aura from '@primeuix/themes/aura'

import App from './App.vue'
import router from './router'
import { i18n } from './i18n'
const pinia = createPinia()
pinia.use(piniaPluginPersistedstate)
const app = createApp(App)
app.use(pinia)
app.use(router)
app.use(i18n)
app.use(PrimeVue, {
  ripple: false,
  theme: {
    preset: Aura,
    options: {
      darkModeSelector: false,
    },
  },
})

if (typeof document !== 'undefined') {
  document.documentElement.lang = String(i18n.global.locale.value || 'en')
}

app.mount('#app')
