import type { Calculation } from '../calculation/Calculation'
import { downToTen } from '../calculation/downToTen'
import { makeTen } from '../calculation/makeTen'
import { strategyOf } from '../calculation/strategy'
import type { Random } from '../session/pickCalculation'

/** En dessous, il n'y a pas trois façons de couper le nombre. */
const SMALLEST_TO_SPLIT = 4

/**
 * Le nombre que la découpe coupe : le petit terme d'une addition, le nombre à retirer d'une
 * soustraction. `toTen` est la première part qui mène à 10, `rest` la seconde.
 */
export function splitParts(calculation: Calculation) {
  if (calculation.operator === 'add') {
    const { small, toTen, rest } = makeTen(calculation)
    return { whole: small, toTen, rest }
  }
  const { taken, toTen, rest } = downToTen(calculation)
  return { whole: taken, toTen, rest }
}

/**
 * « Découpe maligne » : trois premières parts possibles, dont celle qui mène à 10. Chercher ce qui
 * manque ne coupe aucun nombre.
 */
export function splitChoices(calculation: Calculation, random: Random): number[] | undefined {
  if (strategyOf(calculation) === 'missingPart') return undefined
  const { whole, toTen } = splitParts(calculation)
  if (whole < SMALLEST_TO_SPLIT) return undefined
  const others = Array.from({ length: whole - 1 }, (_, i) => i + 1).filter((n) => n !== toTen)
  const choices = [toTen]
  while (choices.length < 3) {
    choices.push(...others.splice(Math.floor(random() * others.length), 1))
  }
  return choices.toSorted((a, b) => a - b)
}
