import { createApp } from 'vue'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import '@fortawesome/fontawesome-free/css/all.min.css'
import './assets/styles.css'

import App from './App.vue'
import router from './router'

import { useTheme } from './composables/useTheme'
import { initSettings } from './composables/useSettings'

// Inisialisasi tema dan pengaturan sebelum membuat aplikasi
useTheme()
initSettings()

const app = createApp(App)
app.use(router)
app.mount('#app')