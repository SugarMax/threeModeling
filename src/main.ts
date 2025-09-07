import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
// ---- element ----
import ElementPlus from 'element-plus'
import 'element-plus/theme-chalk/dark/css-vars.css'
// import './styles/dark/css-vars.css'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(ElementPlus)

app.mount('#app')
