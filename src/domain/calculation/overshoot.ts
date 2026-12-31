import { resultOf, type Calculation } from './Calculation'

/** Au-delà, la stratégie ne s'apprend pas sur ces nombres (ADR 0006). */
const LARGEST_AMOUNT = 39

/**
 * 47 + 38 = 47 + 40 − 2, ou 63 − 29 = 63 − 30 + 1 : un grand saut qui va trop loin, puis un retour.
 * `amount`, `jump` et `back` portent le signe de leur propre déplacement : négatif vers les nombres
 * plus petits.
 */
export interface Overshoot {
  readonly start: number
  /** Ce qu'on ajoute ou retire : 38 ou −29. */
  readonly amount: number
  /** La dizaine juste au-delà. */
  readonly jump: number
  /** Ce qui revient de ce que le grand saut a fait en trop. */
  readonly back: number
  /** Où le grand saut arrive. */
  readonly landing: number
  readonly result: number
}

export function overshoot(calculation: Calculation): Overshoot {
  const { left, right, operator } = calculation
  if (operator === 'multiply' || right % 10 < 8 || right > LARGEST_AMOUNT) {
    throw new RangeError(
      'La stratégie ne vaut que pour ajouter ou retirer 8, 9, 18, 19, 28, 29, 38 ou 39',
    )
  }
  const direction = operator === 'add' ? 1 : -1
  const amount = direction * right
  const jump = direction * Math.ceil(right / 10) * 10
  return {
    start: left,
    amount,
    jump,
    back: amount - jump,
    landing: left + jump,
    result: resultOf(calculation),
  }
}
