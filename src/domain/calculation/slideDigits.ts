import { resultOf, type Calculation } from './Calculation'

/** Les multiplicateurs qui font glisser les chiffres : × 100, c'est × 10 puis encore × 10. */
const SLIDES = [
  { by: 100, ranks: 2 },
  { by: 10, ranks: 1 },
] as const

/** 37 × 100 : chaque chiffre de 37 vaut 100 fois plus et glisse de deux rangs. */
export type SlideDigits = (typeof SLIDES)[number] & {
  /** Le nombre qui glisse : celui qui n'est ni 10 ni 100. */
  readonly number: number
  readonly product: number
}

function slideOf({ left, operator, right }: Calculation) {
  if (operator !== 'multiply') return undefined
  return SLIDES.find(({ by }) => left === by || right === by)
}

export function isByTenOrHundred(calculation: Calculation): boolean {
  return slideOf(calculation) !== undefined
}

export function slideDigits(calculation: Calculation): SlideDigits {
  const slide = slideOf(calculation)
  if (!slide) {
    throw new RangeError('La stratégie ne vaut que pour une multiplication par 10 ou 100')
  }
  const { left, right } = calculation
  const number = left === slide.by ? right : left
  return { ...slide, number, product: resultOf(calculation) }
}
