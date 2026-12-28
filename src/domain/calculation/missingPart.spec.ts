import { describe, expect, it } from 'vite-plus/test'
import { addition, subtraction } from './Calculation'
import { missingPart } from './missingPart'
import { strategyOf } from './strategy'

describe('stratégie d’un calcul', () => {
  it('complète à 10 pour une addition', () => {
    expect(strategyOf(addition(3, 9))).toBe('makeTen')
  })

  it('cherche ce qui manque quand on retire plus qu’il ne reste', () => {
    expect(strategyOf(subtraction(12, 9))).toBe('missingPart')
    expect(strategyOf(subtraction(11, 6))).toBe('missingPart')
  })

  it('redescend à 10 sinon, doubles compris', () => {
    expect(strategyOf(subtraction(13, 5))).toBe('downToTen')
    expect(strategyOf(subtraction(12, 6))).toBe('downToTen')
  })
})

describe('partie manquante', () => {
  it('va de 9 à 12 par 10 : 1 puis 2', () => {
    expect(missingPart(subtraction(12, 9))).toEqual({
      total: 12,
      known: 9,
      toTen: 1,
      rest: 2,
      missing: 3,
    })
  })

  it('refuse un calcul d’une autre stratégie', () => {
    expect(() => missingPart(subtraction(13, 5))).toThrow(RangeError)
    expect(() => missingPart(addition(9, 3))).toThrow(RangeError)
  })
})
