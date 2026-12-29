import { createRouter, createWebHashHistory, type Router, type RouterHistory } from 'vue-router'
import { PLACES, WORLD_PLACES } from './places'
import AdultScreen from './screens/AdultScreen.vue'
import CourseScreen from './screens/CourseScreen.vue'
import HomeScreen from './screens/HomeScreen.vue'
import MissionScreen from './screens/MissionScreen.vue'
import WorldScreen from './screens/WorldScreen.vue'

/** Les écrans d'où l'on peut recharger l'application sans rien interrompre. */
const reloadable = { reloadable: true }

/** Mode hash : pas de 404 sur GitHub Pages, et le bouton retour d'Android fonctionne. */
export function createAppRouter(history: RouterHistory = createWebHashHistory()): Router {
  return createRouter({
    history,
    routes: [
      { path: '/', component: HomeScreen, meta: reloadable },
      ...WORLD_PLACES.map((world) => ({
        path: world.path,
        component: WorldScreen,
        props: { world },
        meta: reloadable,
      })),
      ...PLACES.flatMap((place) => [
        { path: place.mapPath, component: CourseScreen, props: { place }, meta: reloadable },
        { path: place.missionPath, component: MissionScreen, props: { place } },
      ]),
      { path: '/adulte', component: AdultScreen },
      { path: '/:pathMatch(.*)*', redirect: '/' },
    ],
  })
}
