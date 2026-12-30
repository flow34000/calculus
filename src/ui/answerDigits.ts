import type { Strategy } from '../domain/calculation/strategy'

/**
 * Le nombre de chiffres que le pavé garde : quatre pour les produits par 10 et 100. Il ne dépend pas de la
 * réponse attendue, qu'il laisserait deviner.
 */
export const answerDigits = (strategy: Strategy) => (strategy === 'slideDigits' ? 4 : 2)
