import { createRouter, createWebHashHistory, type Router, type RouterHistory } from 'vue-router'
import { PLACES } from './places'
import AdultScreen from './screens/AdultScreen.vue'
import HomeScreen from './screens/HomeScreen.vue'
import MissionScreen from './screens/MissionScreen.vue'

/** Mode hash : pas de 404 sur GitHub Pages, et le bouton retour d'Android fonctionne. */
export function createAppRouter(history: RouterHistory = createWebHashHistory()): Router {
  return createRouter({
    history,
    routes: [
      ...PLACES.flatMap((place) => [
        { path: place.mapPath, component: HomeScreen, props: { place }, meta: { map: true } },
        { path: place.missionPath, component: MissionScreen, props: { place } },
      ]),
      { path: '/adulte', component: AdultScreen },
      { path: '/:pathMatch(.*)*', redirect: '/' },
    ],
  })
}
