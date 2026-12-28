import { resultOf, type Calculation } from './Calculation'

export type Strategy = 'makeTen' | 'downToTen' | 'missingPart'

/**
 * La stratégie enseignée pour un calcul. Une soustraction où l'on retire plus qu'il ne reste se
 * résout en cherchant ce qui manque (ADR 0002).
 */
export function strategyOf(calculation: Calculation): Strategy {
  if (calculation.operator === 'add') return 'makeTen'
  return calculation.right > resultOf(calculation) ? 'missingPart' : 'downToTen'
}
