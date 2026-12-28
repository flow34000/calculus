import type { Calculation, Operator } from '../calculation/Calculation'
import { crossingTenAdditions, crossingTenSubtractions } from '../calculation/crossingTen'
import { strategyOf, type Strategy } from '../calculation/strategy'

/** Ce qu'une mission et sa carte font travailler. */
export interface Destination {
  readonly id: 'addition' | 'subtraction' | 'missingPart'
  /** L'opération qu'elle enseigne. */
  readonly operator: Operator
  /** Dans l'ordre d'apprentissage, qui est aussi celui des étoiles de la carte. */
  readonly calculations: readonly Calculation[]
  /** Au test de départ, une réponse juste ne compte que dans ce délai. */
  readonly fluentWithinMs: number
  /** Les calculs d'une autre destination qu'on entretient en s'exerçant, une fois réussis. */
  readonly revisited: readonly Calculation[]
}

const subtractionsBy = (strategy: Strategy) =>
  crossingTenSubtractions().filter((calculation) => strategyOf(calculation) === strategy)

export const ADDITION: Destination = {
  id: 'addition',
  operator: 'add',
  calculations: crossingTenAdditions(),
  // Au-delà, on considère qu'elle a compté : la réponse n'est pas encore automatique.
  fluentWithinMs: 8_000,
  revisited: [],
}

/** « Retour sur Terre », en redescendant à 10. */
export const SUBTRACTION: Destination = {
  id: 'subtraction',
  operator: 'subtract',
  calculations: subtractionsBy('downToTen'),
  // Une soustraction demande plus de temps qu'une addition (ADR 0002).
  fluentWithinMs: 12_000,
  revisited: crossingTenAdditions(),
}

/** « Retour sur Terre », en cherchant ce qui manque. */
export const MISSING_PART: Destination = {
  ...SUBTRACTION,
  id: 'missingPart',
  calculations: subtractionsBy('missingPart'),
}
