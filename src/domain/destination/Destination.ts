import type { Calculation } from '../calculation/Calculation'
import { crossingTenAdditions } from '../calculation/crossingTen'

/** Ce qu'une mission et sa carte font travailler. */
export interface Destination {
  /** Dans l'ordre d'apprentissage, qui est aussi celui des étoiles de la carte. */
  readonly calculations: readonly Calculation[]
}

export const ADDITION: Destination = { calculations: crossingTenAdditions() }
