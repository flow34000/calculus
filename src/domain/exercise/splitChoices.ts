import type { Calculation } from '../calculation/Calculation'
import { makeTen } from '../calculation/makeTen'
import type { Random } from '../session/pickCalculation'

/** En dessous, il n'y a pas trois façons de couper le petit nombre. */
const SMALLEST_TO_SPLIT = 4

/**
 * « Découpe maligne » : trois premières parts possibles du petit nombre, dont celle qui remplit
 * la dizaine.
 */
export function splitChoices(calculation: Calculation, random: Random): number[] | undefined {
  const { small, toTen } = makeTen(calculation)
  if (small < SMALLEST_TO_SPLIT) return undefined
  const others = Array.from({ length: small - 1 }, (_, i) => i + 1).filter((n) => n !== toTen)
  const choices = [toTen]
  while (choices.length < 3) {
    choices.push(...others.splice(Math.floor(random() * others.length), 1))
  }
  return choices.toSorted((a, b) => a - b)
}
