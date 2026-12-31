import type { Strategy } from '../domain/calculation/strategy'

/** Les stratégies dont les réponses dépassent deux chiffres. */
const LONGER: Partial<Record<Strategy, number>> = {
  // Les produits par 10 et 100.
  slideDigits: 4,
  // Les additions qui passent 100, jusqu'à 138.
  overshoot: 3,
}

/**
 * Le nombre de chiffres que le pavé garde. Il ne dépend pas de la réponse attendue, qu'il laisserait
 * deviner.
 */
export const answerDigits = (strategy: Strategy) => LONGER[strategy] ?? 2
