import { resultOf, type Calculation, type Operator } from './Calculation'
import { isByFive } from './halfOfTen'

export type Strategy = 'makeTen' | 'downToTen' | 'missingPart' | 'halfOfTen'

const STRATEGIES: Record<Operator, (calculation: Calculation) => Strategy> = {
  add: () => 'makeTen',
  subtract: (calculation) =>
    calculation.right > resultOf(calculation) ? 'missingPart' : 'downToTen',
  multiply: (calculation) => {
    if (!isByFive(calculation)) {
      throw new RangeError('Aucune stratégie pour cette multiplication')
    }
    return 'halfOfTen'
  },
}

/**
 * La stratégie enseignée pour un calcul. Une soustraction où l'on retire plus qu'il ne reste se
 * résout en cherchant ce qui manque (ADR 0002).
 */
export function strategyOf(calculation: Calculation): Strategy {
  return STRATEGIES[calculation.operator](calculation)
}
