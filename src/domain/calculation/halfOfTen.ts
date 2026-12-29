import { resultOf, type Calculation } from './Calculation'

/** 5 × 8 est la moitié de 80 : on prend 5 des 10 rangées de `columns` jetons. */
export interface HalfOfTen {
  readonly wholeRows: 10
  readonly rows: 5
  readonly columns: number
  /** Les jetons des 10 rangées. */
  readonly whole: number
  readonly product: number
}

export function isByFive({ left, operator, right }: Calculation): boolean {
  return operator === 'multiply' && (left === 5 || right === 5)
}

export function halfOfTen(calculation: Calculation): HalfOfTen {
  const { left, right } = calculation
  if (!isByFive(calculation)) {
    throw new RangeError('La stratégie ne vaut que pour une multiplication par 5')
  }
  const columns = left === 5 ? right : left
  return { wholeRows: 10, rows: 5, columns, whole: 10 * columns, product: resultOf(calculation) }
}
