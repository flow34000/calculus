import { resultOf, type Calculation } from './Calculation'

/** 37 × 10 : chaque chiffre de 37 vaut 10 fois plus et glisse d'un rang. */
export interface SlideDigits {
  /** Le nombre qui glisse : celui qui n'est pas 10. */
  readonly number: number
  readonly product: number
}

export function isByTen({ left, operator, right }: Calculation): boolean {
  return operator === 'multiply' && (left === 10 || right === 10)
}

export function slideDigits(calculation: Calculation): SlideDigits {
  if (!isByTen(calculation)) {
    throw new RangeError('La stratégie ne vaut que pour une multiplication par 10')
  }
  const { left, right } = calculation
  return { number: left === 10 ? right : left, product: resultOf(calculation) }
}
