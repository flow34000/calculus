import { registerSW } from 'virtual:pwa-register'
import type { Router } from 'vue-router'
import { reloadOnlyOnMap } from './ui/updates'

/**
 * L'application installée sert d'abord sa copie locale. Ici, elle cherche une nouvelle version
 * à l'ouverture et à chaque retour au premier plan, puis se recharge d'elle-même.
 */
export function registerUpdates(router: Router): void {
  registerSW({
    immediate: true,
    onNeedReload: reloadOnlyOnMap(router, () => window.location.reload()),
    onRegisteredSW: (_url, registration) => {
      document.addEventListener('visibilitychange', () => {
        // Hors connexion, la recherche échoue : on réessaiera au prochain retour.
        if (document.visibilityState === 'visible') registration?.update().catch(() => {})
      })
    },
  })
}
