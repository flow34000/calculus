import { resultOf, type Calculation } from './Calculation'

/** Au-delà, la stratégie ne s'apprend pas sur ces nombres (ADR 0006). */
const LARGEST_ADDED = 39

/** 47 + 38 = 47 + 40 − 2 : un grand saut qui va trop loin, puis un retour. */
export interface Overshoot {
  readonly start: number
  readonly added: number
  /** La dizaine juste au-dessus du nombre ajouté. */
  readonly jump: number
  /** Ce que le grand saut a ajouté en trop. */
  readonly back: number
  /** Où le grand saut arrive. */
  readonly landing: number
  readonly result: number
}

export function overshoot(calculation: Calculation): Overshoot {
  const { left, right, operator } = calculation
  if (operator !== 'add' || right % 10 < 8 || right > LARGEST_ADDED) {
    throw new RangeError('La stratégie ne vaut que pour ajouter 8, 9, 18, 19, 28, 29, 38 ou 39')
  }
  const jump = Math.ceil(right / 10) * 10
  return {
    start: left,
    added: right,
    jump,
    back: jump - right,
    landing: left + jump,
    result: resultOf(calculation),
  }
}
