import { createRouter, createWebHashHistory, type Router, type RouterHistory } from 'vue-router'
import { ADDITION } from '../domain/destination/Destination'
import HomeScreen from './screens/HomeScreen.vue'
import MissionScreen from './screens/MissionScreen.vue'

/** Mode hash : pas de 404 sur GitHub Pages, et le bouton retour d'Android fonctionne. */
export function createAppRouter(history: RouterHistory = createWebHashHistory()): Router {
  return createRouter({
    history,
    routes: [
      { path: '/', name: 'home', component: HomeScreen, props: { destination: ADDITION } },
      {
        path: '/mission',
        name: 'mission',
        component: MissionScreen,
        props: { destination: ADDITION },
      },
      { path: '/:pathMatch(.*)*', redirect: '/' },
    ],
  })
}
