import type { StarState } from '../domain/mastery/CalculationRecord'

/** Ce que veut dire chaque état d'une étoile, dans l'ordre de la légende. */
export const STATE_NAMES: Record<StarState, string> = {
  new: 'à découvrir',
  warm: 'ça chauffe',
  known: 'je le sais',
}
