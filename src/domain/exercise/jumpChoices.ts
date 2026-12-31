import type { Overshoot } from '../calculation/overshoot'

/** Les nombres proposés à chaque saut de la ligne, avec leur signe. */
export interface JumpChoices {
  /** Du plus petit saut au plus grand, en avant comme en arrière. */
  readonly jump: readonly number[]
  /** Dans l'ordre croissant. */
  readonly back: readonly number[]
}

/**
 * Le grand saut : la bonne dizaine et ses voisines, sans « + 0 ». Le retour : le bon, le même nombre
 * dans l'autre sens, et l'autre taille (1 ou 2) dans le bon sens.
 */
export function jumpChoices({ jump, back }: Overshoot): JumpChoices {
  const direction = Math.sign(jump)
  const middle = Math.max(Math.abs(jump), 20)
  const otherSize = Math.sign(back) * (3 - Math.abs(back))
  return {
    jump: [middle - 10, middle, middle + 10].map((size) => direction * size),
    back: [-back, back, otherSize].toSorted((a, b) => a - b),
  }
}
