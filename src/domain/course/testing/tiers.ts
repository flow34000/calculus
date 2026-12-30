import { multiplication } from '../../calculation/Calculation'
import { tier } from '../Star'

/** Des paliers d'essai, tant que le catalogue n'en a pas. */
export const TWO_DIGITS = tier('essai-deux-chiffres', 'Deux chiffres × 10', (random) =>
  multiplication(11 + Math.floor(random() * 89), 10),
)

export const THREE_DIGITS = tier('essai-trois-chiffres', 'Trois chiffres × 10', (random) =>
  multiplication(101 + Math.floor(random() * 899), 10),
)
