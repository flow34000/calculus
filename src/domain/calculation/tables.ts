import { multiplication, type Calculation } from './Calculation'

/** Les tables à retenir : × 1, × 2 et × 10 sont des règles, sans étoile (ADR 0004). */
const TABLES = [3, 4, 5, 6, 7, 8, 9]

/** Les calculs avec 5, dans l'ordre croissant. */
export function fiveTimes(): Calculation[] {
  return TABLES.map((other) => multiplication(5, other))
}
