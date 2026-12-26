import type { Router } from 'vue-router'

/**
 * Recharge l'application pour appliquer une nouvelle version, seulement depuis la carte : une
 * mission en cours n'est jamais coupée.
 */
export function reloadOnlyOnMap(router: Router, reload: () => void): () => void {
  let pending = false
  const apply = () => {
    if (pending && router.currentRoute.value.name === 'home') reload()
  }
  router.afterEach(apply)
  return () => {
    pending = true
    apply()
  }
}
