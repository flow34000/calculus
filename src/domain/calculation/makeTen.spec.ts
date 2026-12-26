import { describe, expect, it } from 'vite-plus/test'
import { addition } from './Calculation'
import { makeTen } from './makeTen'

describe('stratégie par la dizaine', () => {
  it('complète à 10 puis ajoute le reste', () => {
    expect(makeTen(addition(8, 5))).toEqual({ big: 8, small: 5, toTen: 2, rest: 3 })
  })

  it('part du plus grand des deux nombres', () => {
    expect(makeTen(addition(4, 9))).toEqual({ big: 9, small: 4, toTen: 1, rest: 3 })
  })

  it('refuse un calcul qui ne passe pas la dizaine', () => {
    expect(() => makeTen(addition(3, 4))).toThrow(RangeError)
  })
})
