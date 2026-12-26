import { addition, signOf, type Calculation } from './Calculation'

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

export function calculationId(calculation: Calculation): string {
  return `${calculation.left}${signOf(calculation)}${calculation.right}`
}

/** Identique pour un calcul et son miroir : 2 + 9 et 9 + 2. */
export function pairKey({ left, right }: Calculation): string {
  return `${Math.max(left, right)}&${Math.min(left, right)}`
}

/** Les 36 additions de nombres à un chiffre dont le résultat dépasse 10, puis leurs miroirs. */
export function crossingTenAdditions(): Calculation[] {
  const straight = PAIRS.map(([big, small]) => addition(big, small))
  const mirrored = PAIRS.filter(([big, small]) => big !== small).map(([big, small]) =>
    addition(small, big),
  )
  return [...straight, ...mirrored]
}
