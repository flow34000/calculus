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
  | 'overshoot'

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
 * La stratégie enseignée pour un calcul des parcours qui ne la déclarent pas d'après ses nombres :
 * 47 + 9 ressemble à « compléter à 10 » alors que son parcours va trop loin puis revient (ADR 0006).
 * Une soustraction où l'on retire plus qu'il ne reste se résout en cherchant ce qui manque (ADR 0002).
 */
export function strategyOf(calculation: Calculation): Strategy {
  return STRATEGIES[calculation.operator](calculation)
}
