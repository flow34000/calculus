import type { Format } from '../../application/Mission'
import {
  gapOf,
  written,
  writtenNumber,
  type Calculation,
} from '../../domain/calculation/Calculation'

/** Le calcul comme il a été posé : « 37 × 10 », ou à trou « 37 × ? = 370 ». */
export function askedQuestion(calculation: Calculation, format: Format): string {
  if (format === 'result') return written(calculation)
  const { known, sign, total } = gapOf(calculation)
  return `${writtenNumber(known)} ${sign} ? = ${writtenNumber(total)}`
}
