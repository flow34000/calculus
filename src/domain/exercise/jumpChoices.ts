import type { Overshoot } from '../calculation/overshoot'

/** Les nombres proposés à chaque saut de la ligne, avec leur signe, dans l'ordre croissant. */
export interface JumpChoices {
  readonly jump: readonly number[]
  readonly back: readonly number[]
}

/**
 * Le grand saut : la bonne dizaine et ses voisines, sans « + 0 ». Le retour : le bon, le même nombre
 * dans l'autre sens, et l'autre taille (1 ou 2) dans le bon sens.
 */
export function jumpChoices({ jump, back }: Overshoot): JumpChoices {
  const middle = Math.max(jump, 20)
  return {
    jump: [middle - 10, middle, middle + 10],
    back: [-back, back, back - 3].toSorted((a, b) => a - b),
  }
}
