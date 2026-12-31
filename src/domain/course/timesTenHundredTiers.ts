import { multiplication } from '../calculation/Calculation'
import type { SlideDigits } from '../calculation/slideDigits'
import { between, drawNumber } from './drawNumber'
import { tier, type Tier } from './Star'

function slidingTier(
  slug: string,
  name: string,
  min: number,
  max: number,
  by: SlideDigits['by'],
): Tier {
  const numbers = between(min, max)
  return tier(slug, name, (random, avoid) => multiplication(drawNumber(numbers, random, avoid), by))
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
