import { addition, type Calculation } from './Calculation'

export function calculationId({ left, operator, right }: Calculation): string {
  return `${left}${operator === 'add' ? '+' : '−'}${right}`
}

/**
 * Les 36 additions de nombres à un chiffre dont le résultat dépasse 10, dans l'ordre de la route :
 * la famille du 9 d'abord, chaque paire commutative côte à côte.
 */
export function crossingTenAdditions(): Calculation[] {
  return [9, 8, 7, 6].flatMap((big) =>
    range(11 - big, big).flatMap((small) =>
      small === big ? [addition(big, big)] : [addition(big, small), addition(small, big)],
    ),
  )
}

function range(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, index) => from + index)
}
