import { createRouter, createWebHashHistory, type Router } from 'vue-router'
import HomeScreen from './screens/HomeScreen.vue'

/** Mode hash : pas de 404 sur GitHub Pages, et le bouton retour d'Android fonctionne. */
export function createAppRouter(): Router {
  return createRouter({
    history: createWebHashHistory(),
    routes: [
      { path: '/', name: 'home', component: HomeScreen },
      { path: '/:pathMatch(.*)*', redirect: '/' },
    ],
  })
}
