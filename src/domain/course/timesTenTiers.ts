import { multiplication } from '../calculation/Calculation'
import { tier, type Tier } from './Star'

/** Un entier de `min` à `max`, autre que `avoid`. */
function drawBetween(min: number, max: number, random: () => number, avoid?: number): number {
  const excluded = avoid !== undefined && avoid >= min && avoid <= max ? avoid : undefined
  const count = max - min + 1 - (excluded === undefined ? 0 : 1)
  const drawn = min + Math.floor(random() * count)
  return excluded !== undefined && drawn >= excluded ? drawn + 1 : drawn
}

function timesTen(slug: string, name: string, min: number, max: number): Tier {
  return tier(slug, name, (random, avoid) =>
    multiplication(drawBetween(min, max, random, avoid), 10),
  )
}

/** 10 n'est pas tiré : « 10 × 10 » ne dirait pas quel nombre faire glisser (ADR 0005). */
export const TWO_DIGITS_TIMES_TEN = timesTen('deux-chiffres-x10', 'Deux chiffres × 10', 11, 99)
export const THREE_DIGITS_TIMES_TEN = timesTen(
  'trois-chiffres-x10',
  'Trois chiffres × 10',
  101,
  999,
)
