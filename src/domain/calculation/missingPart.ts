import { resultOf, type Calculation } from './Calculation'
import { strategyOf } from './strategy'

/** 12 − 9 : de `known` à `total`, il manque `toTen` pour faire 10, puis `rest`. */
export interface MissingPart {
  readonly total: number
  readonly known: number
  readonly toTen: number
  readonly rest: number
  readonly missing: number
}

export function missingPart(calculation: Calculation): MissingPart {
  const { left, right } = calculation
  if (strategyOf(calculation) !== 'missingPart' || left <= 10 || right > 9) {
    throw new RangeError('La stratégie ne vaut que pour retirer plus qu’il ne reste au-delà de 10')
  }
  return {
    total: left,
    known: right,
    toTen: 10 - right,
    rest: left - 10,
    missing: resultOf(calculation),
  }
}
