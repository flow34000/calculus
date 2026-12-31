import type { Calculation } from '../calculation/Calculation'
import { downToTen } from '../calculation/downToTen'
import { makeTen } from '../calculation/makeTen'
import type { Strategy } from '../calculation/strategy'
import type { Random } from '../session/pickStar'

/** En dessous, il n'y a pas trois façons de couper le nombre. */
const SMALLEST_TO_SPLIT = 4

/** Le nombre coupé en deux : `toTen` est la première part qui mène à 10, `rest` la seconde. */
export interface SplitParts {
  readonly whole: number
  readonly toTen: number
  readonly rest: number
}

/**
 * Le nombre que chaque stratégie coupe : le petit terme d'une addition, le nombre à retirer d'une
 * soustraction. Chercher ce qui manque n'en coupe aucun, un rectangle de jetons ne laisse pas le
 * choix, faire glisser les chiffres ne coupe rien, et aller trop loin puis revenir non plus.
 */
const SPLITS: Record<Strategy, ((calculation: Calculation) => SplitParts) | undefined> = {
  makeTen: (calculation) => {
    const { small, toTen, rest } = makeTen(calculation)
    return { whole: small, toTen, rest }
  },
  downToTen: (calculation) => {
    const { taken, toTen, rest } = downToTen(calculation)
    return { whole: taken, toTen, rest }
  },
  missingPart: undefined,
  halfOfTen: undefined,
  cutRows: undefined,
  slideDigits: undefined,
  overshoot: undefined,
}

export function splitParts(calculation: Calculation, strategy: Strategy): SplitParts {
  const split = SPLITS[strategy]
  if (!split) throw new RangeError('Cette stratégie ne coupe aucun nombre')
  return split(calculation)
}

/** « Découpe maligne » : trois premières parts possibles, dont celle qui mène à 10. */
export function splitChoices(
  calculation: Calculation,
  strategy: Strategy,
  random: Random,
): number[] | undefined {
  if (!SPLITS[strategy]) return undefined
  const { whole, toTen } = splitParts(calculation, strategy)
  if (whole < SMALLEST_TO_SPLIT) return undefined
  const others = Array.from({ length: whole - 1 }, (_, i) => i + 1).filter((n) => n !== toTen)
  const choices = [toTen]
  while (choices.length < 3) {
    choices.push(...others.splice(Math.floor(random() * others.length), 1))
  }
  return choices.toSorted((a, b) => a - b)
}
