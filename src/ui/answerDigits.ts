import type { Strategy } from '../domain/calculation/strategy'

/** Le nombre de chiffres des stratégies dont les réponses en dépassent deux. */
const DIGITS: Partial<Record<Strategy, number>> = {
  // Les produits par 10 et 100.
  slideDigits: 4,
  // Les additions qui passent 100, jusqu'à 138. Le retrait, de la même stratégie, garde ce pavé.
  overshoot: 3,
}

/**
 * Le nombre de chiffres que le pavé garde. Il ne dépend pas de la réponse attendue, qu'il laisserait
 * deviner.
 */
export const answerDigits = (strategy: Strategy) => DIGITS[strategy] ?? 2
