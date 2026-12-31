import { describe, expect, it } from 'vite-plus/test'
import { addition, multiplication, subtraction } from './Calculation'
import { overshoot } from './overshoot'

describe('aller trop loin puis revenir', () => {
  it('ajoute la dizaine juste au-dessus, puis revient de ce qui est en trop', () => {
    expect(overshoot(addition(47, 38))).toEqual({
      start: 47,
      amount: 38,
      jump: 40,
      back: -2,
      landing: 87,
      result: 85,
    })
    expect(overshoot(addition(63, 9))).toMatchObject({
      jump: 10,
      back: -1,
      landing: 73,
      result: 72,
    })
  })

  it('retire la dizaine juste au-dessus, puis rend ce qui est en trop', () => {
    expect(overshoot(subtraction(63, 29))).toEqual({
      start: 63,
      amount: -29,
      jump: -30,
      back: 1,
      landing: 33,
      result: 34,
    })
    expect(overshoot(subtraction(40, 39))).toMatchObject({ landing: 0, result: 1 })
  })

  it.each([
    addition(47, 5),
    addition(47, 40),
    addition(47, 48),
    subtraction(63, 27),
    subtraction(63, 49),
    multiplication(3, 9),
  ])('ne vaut pas pour $left $operator $right', (calculation) => {
    expect(() => overshoot(calculation)).toThrow(RangeError)
  })
})
