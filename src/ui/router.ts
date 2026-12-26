import { createRouter, createWebHashHistory, type Router, type RouterHistory } from 'vue-router'
import HomeScreen from './screens/HomeScreen.vue'
import MissionScreen from './screens/MissionScreen.vue'

/** Mode hash : pas de 404 sur GitHub Pages, et le bouton retour d'Android fonctionne. */
export function createAppRouter(history: RouterHistory = createWebHashHistory()): Router {
  return createRouter({
    history,
    routes: [
      { path: '/', name: 'home', component: HomeScreen },
      { path: '/mission', name: 'mission', component: MissionScreen },
      { path: '/:pathMatch(.*)*', redirect: '/' },
    ],
  })
}
