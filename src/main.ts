import { createApp } from 'vue'
import App from './ui/App.vue'
import { createAppRouter } from './ui/router'
import './ui/styles/base.css'

createApp(App).use(createAppRouter()).mount('#app')
