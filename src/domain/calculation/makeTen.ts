import { resultOf, type Calculation } from './Calculation'

/** 8 + 5 = 8 + 2 + 3 : `big` + `toTen` font 10, il reste `rest`. */
export interface MakeTen {
  readonly big: number
  readonly small: number
  readonly toTen: number
  readonly rest: number
}

export function makeTen(calculation: Calculation): MakeTen {
  const { left, right, operator } = calculation
  if (operator !== 'add' || left > 9 || right > 9 || resultOf(calculation) <= 10) {
    throw new RangeError('La stratégie ne vaut que pour une addition qui passe la dizaine')
  }
  const big = Math.max(left, right)
  const small = Math.min(left, right)
  const toTen = 10 - big
  return { big, small, toTen, rest: small - toTen }
}
