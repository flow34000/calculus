import { crossingTenAdditions, crossingTenSubtractions } from '../calculation/crossingTen'
import { strategyOf, type Strategy } from '../calculation/strategy'
import { fiveTimes, sixToNineTimes, threeAndFourTimes } from '../calculation/tables'
import {
  ADD_EIGHT_OR_NINE,
  ADD_EIGHT_OR_NINE_PAST_HUNDRED,
  ADD_EIGHTEEN_TO_THIRTY_NINE,
  ADD_EIGHTEEN_TO_THIRTY_NINE_PAST_HUNDRED,
  REMOVE_EIGHT_OR_NINE,
  REMOVE_EIGHT_OR_NINE_PAST_HUNDRED,
  REMOVE_EIGHTEEN_TO_THIRTY_NINE,
  REMOVE_EIGHTEEN_TO_THIRTY_NINE_PAST_HUNDRED,
} from './overshootTiers'
import type { Star } from './Star'
import {
  ONE_DIGIT_TIMES_HUNDRED,
  THREE_DIGITS_TIMES_TEN,
  TWO_DIGITS_TIMES_HUNDRED,
  TWO_DIGITS_TIMES_TEN,
} from './timesTenHundredTiers'

export type WorldId = 'moon' | 'earth' | 'mars'
export type CourseId =
  | 'addition'
  | 'addNearTens'
  | 'subtraction'
  | 'missingPart'
  | 'subtractNearTens'
  | 'timesFive'
  | 'timesThreeFour'
  | 'timesSixToNine'
  | 'timesTenHundred'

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
  /** Ses étoiles, dans l'ordre d'apprentissage, qui est aussi celui de la carte. */
  readonly stars: readonly Star[]
  /** Ce que sa carte précise sur les noms de ses étoiles. Elle les nomme alors. */
  readonly starsNote?: string
  /** La manière de décomposer ses calculs qu'il enseigne. */
  readonly strategy: Strategy
  /** Faux quand sa mission saute « voir ». */
  readonly hasSee: boolean
  /**
   * La durée de « comprendre » sur une mission de 10 minutes, quand elle diffère de l'habituelle.
   * Le temps restant va à « s'exercer ».
   */
  readonly understandMinutes?: number
  /** Au test de départ, une réponse juste ne compte que dans ce délai. */
  readonly fluentWithinMs: number
  /** Les parcours dont on entretient les calculs en s'exerçant, une fois réussis. */
  readonly revisits: readonly CourseId[]
}

/** Dans l'ordre d'affichage. */
export const WORLDS: Record<WorldId, World> = {
  moon: { title: 'Cap sur la Lune', place: 'sur la Lune' },
  earth: { title: 'Retour sur Terre', place: 'sur Terre' },
  mars: { title: 'Cap sur Mars', place: 'sur Mars' },
}

/** La règle qui répartit les soustractions entre les deux parcours (ADR 0002). */
const subtractionsBy = (strategy: Strategy) =>
  crossingTenSubtractions().filter((calculation) => strategyOf(calculation) === strategy)

export const ADDITION = {
  id: 'addition',
  world: 'moon',
  title: 'Compléter à 10',
  stars: crossingTenAdditions(),
  strategy: 'makeTen',
  hasSee: true,
  // Au-delà, on considère qu'elle a compté : la réponse n'est pas encore automatique.
  fluentWithinMs: 8_000,
  revisits: [],
} as const satisfies Course

/** Ce que les parcours qui vont trop loin puis reviennent ont en commun (ADR 0006). */
const NEAR_TENS_COMMON = {
  starsNote: '« 18 à 39 » : seulement les nombres finissant par 8 ou 9.',
  strategy: 'overshoot',
  hasSee: false,
  // La moyenne attendue par le programme pour les procédures, saisie comprise.
  fluentWithinMs: 12_000,
  revisits: [],
} as const

export const ADD_NEAR_TENS = {
  ...NEAR_TENS_COMMON,
  id: 'addNearTens',
  world: 'moon',
  title: 'Ajouter 9, 19, 29…',
  stars: [
    ADD_EIGHT_OR_NINE,
    ADD_EIGHTEEN_TO_THIRTY_NINE,
    ADD_EIGHT_OR_NINE_PAST_HUNDRED,
    ADD_EIGHTEEN_TO_THIRTY_NINE_PAST_HUNDRED,
  ],
} as const satisfies Course

export const SUBTRACTION = {
  id: 'subtraction',
  world: 'earth',
  title: 'Redescendre à 10',
  stars: subtractionsBy('downToTen'),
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
  stars: subtractionsBy('missingPart'),
  strategy: 'missingPart',
  hasSee: true,
  fluentWithinMs: 12_000,
  revisits: ['addition'],
} as const satisfies Course

export const SUBTRACT_NEAR_TENS = {
  ...NEAR_TENS_COMMON,
  id: 'subtractNearTens',
  world: 'earth',
  title: 'Retirer 9, 19, 29…',
  stars: [
    REMOVE_EIGHT_OR_NINE,
    REMOVE_EIGHTEEN_TO_THIRTY_NINE,
    REMOVE_EIGHT_OR_NINE_PAST_HUNDRED,
    REMOVE_EIGHTEEN_TO_THIRTY_NINE_PAST_HUNDRED,
  ],
} as const satisfies Course

/** Ce que les parcours de multiplication ont en commun (ADR 0004). */
const TIMES_COMMON = {
  world: 'mars',
  // Son temps va à « s'exercer ».
  hasSee: false,
  // Le programme attend en moyenne 5 secondes en fin de CE2 : un seuil à ajuster à l'usage.
  fluentWithinMs: 8_000,
} as const

export const TIMES_FIVE = {
  ...TIMES_COMMON,
  id: 'timesFive',
  title: 'Le 5',
  stars: fiveTimes(),
  strategy: 'halfOfTen',
  revisits: [],
} as const satisfies Course

export const TIMES_THREE_FOUR = {
  ...TIMES_COMMON,
  id: 'timesThreeFour',
  title: '3 et 4',
  stars: threeAndFourTimes(),
  strategy: 'cutRows',
  revisits: [],
} as const satisfies Course

export const TIMES_SIX_TO_NINE = {
  ...TIMES_COMMON,
  id: 'timesSixToNine',
  title: '6 à 9',
  stars: sixToNineTimes(),
  strategy: 'cutRows',
  revisits: ['timesFive', 'timesThreeFour'],
} as const satisfies Course

export const TIMES_TEN_HUNDRED = {
  id: 'timesTenHundred',
  world: 'mars',
  title: '× 10 et × 100',
  stars: [
    TWO_DIGITS_TIMES_TEN,
    THREE_DIGITS_TIMES_TEN,
    ONE_DIGIT_TIMES_HUNDRED,
    TWO_DIGITS_TIMES_HUNDRED,
  ],
  strategy: 'slideDigits',
  hasSee: false,
  understandMinutes: 2,
  // Aucune cadence attendue n'a été trouvée dans le programme : un seuil à ajuster à l'usage.
  fluentWithinMs: 10_000,
  revisits: [],
} as const satisfies Course

/** Chaque parcours, décrit une seule fois. */
export const CATALOGUE: { readonly [Id in CourseId]: Course & { readonly id: Id } } = {
  addition: ADDITION,
  addNearTens: ADD_NEAR_TENS,
  subtraction: SUBTRACTION,
  missingPart: MISSING_PART,
  subtractNearTens: SUBTRACT_NEAR_TENS,
  timesFive: TIMES_FIVE,
  timesThreeFour: TIMES_THREE_FOUR,
  timesSixToNine: TIMES_SIX_TO_NINE,
  timesTenHundred: TIMES_TEN_HUNDRED,
}

/** Dans l'ordre d'affichage. */
export const COURSES: readonly Course[] = Object.values(CATALOGUE)
