import type { Router } from 'vue-router'

/**
 * Remonte d'un niveau sans empiler l'écran quitté, pour que le retour d'Android n'y ramène pas : on
 * recule dans l'historique quand le niveau du dessus y est juste avant, sinon on remplace.
 */
export function goUp(router: Router, to: string): void {
  if (router.options.history.state['back'] === to) router.back()
  else void router.replace(to)
}
