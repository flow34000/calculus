import '@fontsource/andika/latin-400.css'
import '@fontsource/andika/latin-700.css'
import { createApp } from 'vue'
import { LocalStorageProgressRepository } from './adapters/LocalStorageProgressRepository'
import { systemClock } from './adapters/systemClock'
import { registerUpdates } from './registerUpdates'
import App from './ui/App.vue'
import { createAppRouter } from './ui/router'
import { servicesKey } from './ui/services'
import './ui/styles/base.css'

// Demande au navigateur de ne pas effacer la progression quand la place manque.
void navigator.storage?.persist?.()

const router = createAppRouter()
registerUpdates(router)

createApp(App)
  .use(router)
  .provide(servicesKey, {
    repository: new LocalStorageProgressRepository(localStorage),
    clock: systemClock,
    random: Math.random,
  })
  .mount('#app')
