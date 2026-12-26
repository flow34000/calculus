import { resultOf, type Calculation } from './Calculation'

/** 13 − 5 = 13 − 3 − 2 : on retire `toTen` pour descendre à 10, puis encore `rest`. */
export interface DownToTen {
  readonly start: number
  readonly taken: number
  readonly toTen: number
  readonly rest: number
}

export function downToTen(calculation: Calculation): DownToTen {
  const { left, right, operator } = calculation
  if (operator !== 'subtract' || left <= 10 || right > 9 || resultOf(calculation) >= 10) {
    throw new RangeError('La stratégie ne vaut que pour une soustraction qui passe la dizaine')
  }
  const toTen = left - 10
  return { start: left, taken: right, toTen, rest: right - toTen }
}
