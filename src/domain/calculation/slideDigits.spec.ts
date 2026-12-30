import { describe, expect, it } from 'vite-plus/test'
import { multiplication, writtenNumber } from './Calculation'
import { slideDigits } from './slideDigits'
import { strategyOf } from './strategy'

describe('faire glisser les chiffres', () => {
  it.each([multiplication(37, 10), multiplication(10, 37)])(
    'fait glisser le nombre qui n’est pas 10, quel que soit le sens posé : %o',
    (calculation) => {
      expect(slideDigits(calculation)).toEqual({ number: 37, ranks: 1, by: 10, product: 370 })
      expect(strategyOf(calculation)).toBe('slideDigits')
    },
  )

  it.each([multiplication(37, 100), multiplication(100, 37)])(
    'fait glisser de deux rangs pour × 100 : %o',
    (calculation) => {
      expect(slideDigits(calculation)).toEqual({ number: 37, ranks: 2, by: 100, product: 3700 })
      expect(strategyOf(calculation)).toBe('slideDigits')
    },
  )

  it('refuse une multiplication sans 10 ni 100', () => {
    expect(() => slideDigits(multiplication(7, 8))).toThrow(RangeError)
  })
})

describe('écriture d’un nombre', () => {
  it.each([
    [7, '7'],
    [990, '990'],
    [9990, '9\u00a0990'],
    ['1000', '1\u00a0000'],
    ['05', '05'],
  ])('sépare les milliers par une espace : %s', (value, written) => {
    expect(writtenNumber(value)).toBe(written)
  })
})
