import { describe, expect, it } from 'vite-plus/test'
import { written } from '../calculation/Calculation'
import {
  ONE_DIGIT_TIMES_HUNDRED,
  THREE_DIGITS_TIMES_TEN,
  TWO_DIGITS_TIMES_HUNDRED,
  TWO_DIGITS_TIMES_TEN,
} from './timesTenHundredTiers'

const lowest = () => 0
const highest = () => 0.999999

describe('paliers × 10 et × 100', () => {
  it.each([
    [TWO_DIGITS_TIMES_TEN, 'Deux chiffres × 10', '11 × 10', '99 × 10'],
    [THREE_DIGITS_TIMES_TEN, 'Trois chiffres × 10', '101 × 10', '999 × 10'],
    [ONE_DIGIT_TIMES_HUNDRED, 'Un chiffre × 100', '2 × 100', '9 × 100'],
    [TWO_DIGITS_TIMES_HUNDRED, 'Deux chiffres × 100', '11 × 100', '99 × 100'],
  ])('tirent entre leurs deux bornes : $name', (tier, name, first, last) => {
    expect(tier.name).toBe(name)
    expect([tier.draw(lowest), tier.draw(highest)].map(written)).toEqual([first, last])
  })

  it('gardent les clés sous lesquelles leurs étoiles sont enregistrées', () => {
    const tiers = [
      TWO_DIGITS_TIMES_TEN,
      THREE_DIGITS_TIMES_TEN,
      ONE_DIGIT_TIMES_HUNDRED,
      TWO_DIGITS_TIMES_HUNDRED,
    ]

    expect(tiers.map((tier) => tier.id)).toEqual([
      'palier:deux-chiffres-x10',
      'palier:trois-chiffres-x10',
      'palier:un-chiffre-x100',
      'palier:deux-chiffres-x100',
    ])
  })

  it('ne tirent aucun des nombres à éviter', () => {
    const draw = (random: () => number, ...avoid: number[]) =>
      written(ONE_DIGIT_TIMES_HUNDRED.draw(random, avoid))

    expect(draw(lowest, 2)).toBe('3 × 100')
    expect(draw(lowest, 3, 2)).toBe('4 × 100')
    expect(draw(highest, 9, 8)).toBe('7 × 100')
    // Hors de ses bornes, il n'y a rien à retirer.
    expect(draw(highest, 550)).toBe('9 × 100')
  })
})
