import { addition, resultOf, subtraction, type Calculation } from './Calculation'

/** Ordre d'apprentissage des paires : familles et résultats mélangés pour ne pas tourner en rond. */
const PAIRS: readonly (readonly [number, number])[] = [
  [9, 2],
  [8, 4],
  [7, 6],
  [6, 6],
  [9, 5],
  [8, 3],
  [7, 4],
  [9, 7],
  [8, 6],
  [6, 5],
  [7, 7],
  [9, 3],
  [8, 5],
  [9, 8],
  [7, 5],
  [8, 8],
  [9, 4],
  [8, 7],
  [9, 6],
  [9, 9],
]

export function calculationId({ left, operator, right }: Calculation): string {
  return `${left}${operator === 'add' ? '+' : '−'}${right}`
}

/**
 * Les deux nombres qui, ajoutés, donnent le même fait : identique pour 9 + 2, 2 + 9, 11 − 2 et
 * 11 − 9.
 */
export function pairKey(calculation: Calculation): string {
  const { left, operator, right } = calculation
  const other = operator === 'add' ? left : resultOf(calculation)
  return `${Math.max(other, right)}&${Math.min(other, right)}`
}

/** Les 36 additions de nombres à un chiffre dont le résultat dépasse 10, puis leurs miroirs. */
export function crossingTenAdditions(): Calculation[] {
  const straight = PAIRS.map(([big, small]) => addition(big, small))
  const mirrored = PAIRS.filter(([big, small]) => big !== small).map(([big, small]) =>
    addition(small, big),
  )
  return [...straight, ...mirrored]
}

/** Les inverses des additions, dans le même ordre : 9 + 2 donne 11 − 2, et 2 + 9 donne 11 − 9. */
export function crossingTenSubtractions(): Calculation[] {
  return crossingTenAdditions().map(({ left, right }) => subtraction(left + right, right))
}
