import { resultOf, type Calculation, type Operator } from './Calculation'
import { isByFive } from './halfOfTen'
import { isByTenOrHundred } from './slideDigits'
import { isFromTables } from './tables'

export type Strategy =
  | 'makeTen'
  | 'downToTen'
  | 'missingPart'
  | 'halfOfTen'
  | 'cutRows'
  | 'slideDigits'

const STRATEGIES: Record<Operator, (calculation: Calculation) => Strategy> = {
  add: () => 'makeTen',
  subtract: (calculation) =>
    calculation.right > resultOf(calculation) ? 'missingPart' : 'downToTen',
  multiply: (calculation) => {
    if (isByTenOrHundred(calculation)) return 'slideDigits'
    if (!isFromTables(calculation)) {
      throw new RangeError('Aucune stratégie pour cette multiplication')
    }
    return isByFive(calculation) ? 'halfOfTen' : 'cutRows'
  },
}

/**
 * La stratégie enseignée pour un calcul. Une soustraction où l'on retire plus qu'il ne reste se
 * résout en cherchant ce qui manque (ADR 0002).
 */
export function strategyOf(calculation: Calculation): Strategy {
  return STRATEGIES[calculation.operator](calculation)
}
