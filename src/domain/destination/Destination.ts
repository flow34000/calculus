import type { Calculation, Operator } from '../calculation/Calculation'
import { crossingTenAdditions, crossingTenSubtractions } from '../calculation/crossingTen'

/** Ce qu'une mission et sa carte font travailler. */
export interface Destination {
  /** L'opération qu'elle enseigne. */
  readonly operator: Operator
  /** Dans l'ordre d'apprentissage, qui est aussi celui des étoiles de la carte. */
  readonly calculations: readonly Calculation[]
  /** La première mission commence par un test de départ. */
  readonly hasPlacement: boolean
}

export const ADDITION: Destination = {
  operator: 'add',
  calculations: crossingTenAdditions(),
  hasPlacement: true,
}

export const SUBTRACTION: Destination = {
  operator: 'subtract',
  calculations: crossingTenSubtractions(),
  hasPlacement: false,
}
