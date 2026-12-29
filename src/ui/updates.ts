import type { Router } from 'vue-router'

/**
 * Recharge l'application pour appliquer une nouvelle version, seulement depuis l'accueil, un monde
 * ou une carte : ni une mission ni l'Espace adulte ne sont coupés.
 */
export function reloadOnlyOnMap(router: Router, reload: () => void): () => void {
  let pending = false
  const apply = () => {
    if (pending && router.currentRoute.value.meta['reloadable']) reload()
  }
  router.afterEach(apply)
  return () => {
    pending = true
    apply()
  }
}
