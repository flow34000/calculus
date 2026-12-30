import { writtenNumber, type Gap } from '../../domain/calculation/Calculation'

/** Un calcul à trou tel qu'on l'écrit : « 37 × ? = 370 ». */
export function gapQuestion({ known, sign, total }: Gap): string {
  return `${writtenNumber(known)} ${sign} ? = ${writtenNumber(total)}`
}
