import { describe, expect, it } from 'vite-plus/test'
import { written } from '../calculation/Calculation'
import { THREE_DIGITS_TIMES_TEN, TWO_DIGITS_TIMES_TEN } from './timesTenTiers'

const lowest = () => 0
const highest = () => 0.999999

describe('paliers × 10', () => {
  it.each([
    [TWO_DIGITS_TIMES_TEN, 'Deux chiffres × 10', '11 × 10', '99 × 10'],
    [THREE_DIGITS_TIMES_TEN, 'Trois chiffres × 10', '101 × 10', '999 × 10'],
  ])('tirent entre leurs deux bornes : $name', (tier, name, first, last) => {
    expect(tier.name).toBe(name)
    expect([tier.draw(lowest), tier.draw(highest)].map(written)).toEqual([first, last])
  })

  it('gardent les clés sous lesquelles leurs étoiles sont enregistrées', () => {
    expect([TWO_DIGITS_TIMES_TEN.id, THREE_DIGITS_TIMES_TEN.id]).toEqual([
      'palier:deux-chiffres-x10',
      'palier:trois-chiffres-x10',
    ])
  })

  it('ne tirent pas le nombre à éviter', () => {
    const draw = (random: () => number, avoid: number) =>
      written(TWO_DIGITS_TIMES_TEN.draw(random, avoid))

    expect(draw(lowest, 11)).toBe('12 × 10')
    expect(draw(highest, 99)).toBe('98 × 10')
    // Hors de ses bornes, il n'y a rien à retirer.
    expect(draw(highest, 550)).toBe('99 × 10')
  })
})
