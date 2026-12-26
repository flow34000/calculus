import type { Random } from '../session/pickCalculation'

export type TenHunt = readonly [number, number, number]

/** Trois nombres à un chiffre dont exactement deux font 10. */
export function tenHunt(random: Random): TenHunt {
  const pick = (choices: readonly number[]) => choices[Math.floor(random() * choices.length)]!
  const digits = [1, 2, 3, 4, 5, 6, 7, 8, 9]
  const first = pick(digits)
  const partner = 10 - first
  const other = pick(digits.filter((n) => n !== first && n !== partner))
  const numbers = [first, partner]
  numbers.splice(Math.floor(random() * 3), 0, other)
  return numbers as unknown as TenHunt
}
