import { multiplication, type Calculation } from './Calculation'

/** Les tables à retenir : × 1, × 2 et × 10 sont des règles, sans étoile (ADR 0004). */
const TABLES = [3, 4, 5, 6, 7, 8, 9]

export function isFromTables({ left, operator, right }: Calculation): boolean {
  return operator === 'multiply' && TABLES.includes(left) && TABLES.includes(right)
}

/** Les calculs avec 5, dans l'ordre croissant. */
export function fiveTimes(): Calculation[] {
  return TABLES.map((other) => multiplication(5, other))
}

/** Familles mélangées, dans l'ordre d'apprentissage, pour ne pas réciter une table. */
const THREE_AND_FOUR: readonly (readonly [number, number])[] = [
  [3, 6],
  [4, 4],
  [3, 8],
  [4, 7],
  [3, 3],
  [4, 9],
  [3, 7],
  [4, 6],
  [3, 9],
  [4, 8],
  [3, 4],
]
const SIX_TO_NINE: readonly (readonly [number, number])[] = [
  [6, 6],
  [7, 8],
  [6, 9],
  [8, 8],
  [6, 7],
  [7, 9],
  [9, 9],
  [6, 8],
  [7, 7],
  [8, 9],
]

const timesOf = (pairs: readonly (readonly [number, number])[]) =>
  pairs.map(([left, right]) => multiplication(left, right))

/** Les calculs avec 3 ou 4 qui ne sont pas dans « Le 5 ». */
export function threeAndFourTimes(): Calculation[] {
  return timesOf(THREE_AND_FOUR)
}

/** Les calculs de 6 à 9 qui ne sont pas dans les deux autres parcours. */
export function sixToNineTimes(): Calculation[] {
  return timesOf(SIX_TO_NINE)
}
