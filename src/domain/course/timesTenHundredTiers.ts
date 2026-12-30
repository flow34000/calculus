import { multiplication } from '../calculation/Calculation'
import type { SlideDigits } from '../calculation/slideDigits'
import { tier, type Tier } from './Star'

/** Un entier de `min` à `max`, hors ceux à éviter. */
function drawBetween(
  min: number,
  max: number,
  random: () => number,
  avoid: readonly number[] = [],
): number {
  const allowed = Array.from({ length: max - min + 1 }, (_, i) => min + i).filter(
    (number) => !avoid.includes(number),
  )
  return allowed[Math.floor(random() * allowed.length)]!
}

function slidingTier(
  slug: string,
  name: string,
  min: number,
  max: number,
  by: SlideDigits['by'],
): Tier {
  return tier(slug, name, (random, avoid) =>
    multiplication(drawBetween(min, max, random, avoid), by),
  )
}

/**
 * 10 et 100 ne sont pas tirés : « 100 × 10 » ne dirait pas quel nombre faire glisser (ADR 0005).
 */
export const TWO_DIGITS_TIMES_TEN = slidingTier(
  'deux-chiffres-x10',
  'Deux chiffres × 10',
  11,
  99,
  10,
)
export const THREE_DIGITS_TIMES_TEN = slidingTier(
  'trois-chiffres-x10',
  'Trois chiffres × 10',
  101,
  999,
  10,
)
export const ONE_DIGIT_TIMES_HUNDRED = slidingTier('un-chiffre-x100', 'Un chiffre × 100', 2, 9, 100)
export const TWO_DIGITS_TIMES_HUNDRED = slidingTier(
  'deux-chiffres-x100',
  'Deux chiffres × 100',
  11,
  99,
  100,
)
