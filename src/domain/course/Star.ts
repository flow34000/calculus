import { calculationId, pairKey, written, type Calculation } from '../calculation/Calculation'

/** Une famille de calculs de même forme, aux nombres tirés au sort, qui a une seule étoile. */
export interface Tier {
  /** La clé sous laquelle sa progression est enregistrée : la changer ferait perdre son étoile. */
  readonly id: string
  readonly name: string
  /**
   * Un calcul de la famille, avec à gauche le nombre tiré qu'on évite de reposer aussitôt. Un trou
   * cache le nombre de droite. `random` renvoie un nombre dans [0, 1[, et `avoid` liste les nombres
   * à ne pas tirer à gauche.
   */
  readonly draw: (random: () => number, avoid?: readonly number[]) => Calculation
}

/** Ce qui porte une étoile d'un parcours. */
export type Star = Calculation | Tier

/** Aucune clé de calcul ne commence ainsi : elles commencent toutes par un chiffre. */
const TIER_PREFIX = 'palier:'

export function tier(slug: string, name: string, draw: Tier['draw']): Tier {
  return { id: `${TIER_PREFIX}${slug}`, name, draw }
}

export function isTier(star: Star): star is Tier {
  return 'draw' in star
}

/** La clé sous laquelle la progression d'une étoile est enregistrée. */
export function starId(star: Star): string {
  return isTier(star) ? star.id : calculationId(star)
}

/** Ce qui évite de reposer une étoile trop vite : sa paire pour un calcul, lui-même pour un palier. */
export function recentKey(star: Star): string {
  return isTier(star) ? star.id : pairKey(star)
}

/** Le calcul à poser pour une étoile : le sien, ou un calcul tiré de sa famille. */
export function calculationFor(
  star: Star,
  random: () => number,
  avoid?: readonly number[],
): Calculation {
  return isTier(star) ? star.draw(random, avoid) : star
}

/** « Deux chiffres × 10 » pour un palier, « 8 + 5 » pour un calcul. */
export function starName(star: Star): string {
  return isTier(star) ? star.name : written(star)
}
