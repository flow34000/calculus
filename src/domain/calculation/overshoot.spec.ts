import { describe, expect, it } from 'vite-plus/test'
import { addition, subtraction } from './Calculation'
import { overshoot } from './overshoot'

describe('aller trop loin puis revenir', () => {
  it('ajoute la dizaine juste au-dessus, puis revient de ce qui est en trop', () => {
    expect(overshoot(addition(47, 38))).toEqual({
      start: 47,
      added: 38,
      jump: 40,
      back: 2,
      landing: 87,
      result: 85,
    })
    expect(overshoot(addition(63, 9))).toMatchObject({ jump: 10, back: 1, landing: 73, result: 72 })
  })

  it.each([addition(47, 5), addition(47, 40), addition(47, 48), subtraction(63, 29)])(
    'ne vaut pas pour $left $operator $right',
    (calculation) => {
      expect(() => overshoot(calculation)).toThrow(RangeError)
    },
  )
})
