import { describe, expect, it } from 'vite-plus/test'
import { addition, resultOf, subtraction } from './Calculation'

describe('Calculation', () => {
  it('donne la somme d’une addition', () => {
    expect(resultOf(addition(8, 5))).toBe(13)
  })

  it('donne la différence d’une soustraction', () => {
    expect(resultOf(subtraction(13, 5))).toBe(8)
  })

  it.each([-1, 1.5, Number.NaN])('refuse %s, qui n’est pas un entier naturel', (value) => {
    expect(() => addition(value, 2)).toThrow(RangeError)
    expect(() => addition(2, value)).toThrow(RangeError)
  })

  it('refuse une soustraction dont le résultat serait négatif', () => {
    expect(() => subtraction(3, 5)).toThrow(RangeError)
  })
})
