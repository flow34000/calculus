import type { Calculation } from '../calculation/Calculation'
import { crossingTenAdditions, crossingTenSubtractions } from '../calculation/crossingTen'
import { strategyOf, type Strategy } from '../calculation/strategy'

export type WorldId = 'moon' | 'earth'
export type CourseId = 'addition' | 'subtraction' | 'missingPart'

/** Un thème qui regroupe des parcours. */
export interface World {
  readonly title: string
  /** Pour dire où sont les étoiles : « 3 sur la Lune ». */
  readonly place: string
}

/** Un parcours : ce qu'une mission et sa carte font travailler. */
export interface Course {
  readonly id: CourseId
  readonly world: WorldId
  readonly title: string
  /** Dans l'ordre d'apprentissage, qui est aussi celui des étoiles de la carte. */
  readonly calculations: readonly Calculation[]
  /** La manière de décomposer ses calculs qu'il enseigne. */
  readonly strategy: Strategy
  /** Faux quand sa mission saute « voir ». */
  readonly hasSee: boolean
  /** Au test de départ, une réponse juste ne compte que dans ce délai. */
  readonly fluentWithinMs: number
  /** Les parcours dont on entretient les calculs en s'exerçant, une fois réussis. */
  readonly revisits: readonly CourseId[]
}

/** Dans l'ordre d'affichage. */
export const WORLDS: Record<WorldId, World> = {
  moon: { title: 'Cap sur la Lune', place: 'sur la Lune' },
  earth: { title: 'Retour sur Terre', place: 'sur Terre' },
}

/** La règle qui répartit les soustractions entre les deux parcours (ADR 0002). */
const subtractionsBy = (strategy: Strategy) =>
  crossingTenSubtractions().filter((calculation) => strategyOf(calculation) === strategy)

export const ADDITION = {
  id: 'addition',
  world: 'moon',
  title: 'Compléter à 10',
  calculations: crossingTenAdditions(),
  strategy: 'makeTen',
  hasSee: true,
  // Au-delà, on considère qu'elle a compté : la réponse n'est pas encore automatique.
  fluentWithinMs: 8_000,
  revisits: [],
} as const satisfies Course

export const SUBTRACTION = {
  id: 'subtraction',
  world: 'earth',
  title: 'Redescendre à 10',
  calculations: subtractionsBy('downToTen'),
  strategy: 'downToTen',
  hasSee: true,
  // Une soustraction demande plus de temps qu'une addition (ADR 0002).
  fluentWithinMs: 12_000,
  revisits: ['addition'],
} as const satisfies Course

export const MISSING_PART = {
  id: 'missingPart',
  world: 'earth',
  title: 'Trouver ce qui manque',
  calculations: subtractionsBy('missingPart'),
  strategy: 'missingPart',
  hasSee: true,
  fluentWithinMs: 12_000,
  revisits: ['addition'],
} as const satisfies Course

/** Chaque parcours, décrit une seule fois. */
export const CATALOGUE: { readonly [Id in CourseId]: Course & { readonly id: Id } } = {
  addition: ADDITION,
  subtraction: SUBTRACTION,
  missingPart: MISSING_PART,
}

/** Dans l'ordre d'affichage. */
export const COURSES: readonly Course[] = Object.values(CATALOGUE)
