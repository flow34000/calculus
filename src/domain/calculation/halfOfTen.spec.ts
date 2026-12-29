import { describe, expect, it } from 'vite-plus/test'
import { addition, multiplication } from './Calculation'
import { halfOfTen } from './halfOfTen'
import { strategyOf } from './strategy'

describe('la moitié de 10 rangées', () => {
  it('prend 5 des 10 rangées : 5 × 8 est la moitié de 80', () => {
    expect(halfOfTen(multiplication(5, 8))).toEqual({
      wholeRows: 10,
      rows: 5,
      columns: 8,
      whole: 80,
      product: 40,
    })
  })

  it('met le 5 en rangées quel que soit le sens posé', () => {
    expect(halfOfTen(multiplication(8, 5))).toEqual(halfOfTen(multiplication(5, 8)))
  })

  it('est la stratégie d’une multiplication par 5', () => {
    expect(strategyOf(multiplication(8, 5))).toBe('halfOfTen')
  })

  it('refuse un autre calcul', () => {
    expect(() => halfOfTen(multiplication(7, 8))).toThrow(RangeError)
    expect(() => halfOfTen(addition(5, 8))).toThrow(RangeError)
    expect(() => strategyOf(multiplication(7, 8))).toThrow(RangeError)
  })
})
