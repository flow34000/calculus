/** Les colonnes du glisse-nombres, de gauche à droite. */
export const PLACE_NAMES = ['Milliers', 'Centaines', 'Dizaines', 'Unités'] as const

/** Les colonnes qu'un glissement de `ranks` rangs laisse libres : celles de droite. */
export const freedPlaces = (ranks: number): readonly number[] =>
  PLACE_NAMES.map((_, place) => place).slice(-ranks)
