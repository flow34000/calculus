import type { Calculation, Operator } from '../calculation/Calculation'
import { crossingTenAdditions, crossingTenSubtractions } from '../calculation/crossingTen'

/** Ce qu'une mission et sa carte font travailler. */
export interface Destination {
  /** L'opération qu'elle enseigne. */
  readonly operator: Operator
  /** Dans l'ordre d'apprentissage, qui est aussi celui des étoiles de la carte. */
  readonly calculations: readonly Calculation[]
  /** Au test de départ, une réponse juste ne compte que dans ce délai. */
  readonly fluentWithinMs: number
  /** Les calculs d'une autre destination qu'on entretient en s'exerçant, une fois réussis. */
  readonly revisited: readonly Calculation[]
}

export const ADDITION: Destination = {
  operator: 'add',
  calculations: crossingTenAdditions(),
  // Au-delà, on considère qu'elle a compté : la réponse n'est pas encore automatique.
  fluentWithinMs: 8_000,
  revisited: [],
}

export const SUBTRACTION: Destination = {
  operator: 'subtract',
  calculations: crossingTenSubtractions(),
  // Une soustraction demande plus de temps qu'une addition (ADR 0002).
  fluentWithinMs: 12_000,
  revisited: crossingTenAdditions(),
}
