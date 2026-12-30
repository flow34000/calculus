import { describe, expect, it } from 'vite-plus/test'
import { addition } from '../calculation/Calculation'
import { THREE_DIGITS_TIMES_TEN, TWO_DIGITS_TIMES_TEN } from '../course/timesTenHundredTiers'
import { countLit } from './countLit'

describe('compteur d’étoiles', () => {
  const lit = { streak: 3, successDays: ['a', 'b'], touched: true, lit: true }

  it('compte ensemble les étoiles de calculs et de paliers', () => {
    const records = { '9+2': lit, 'palier:deux-chiffres-x10': lit }

    expect(
      countLit(
        [addition(9, 2), addition(8, 4), TWO_DIGITS_TIMES_TEN, THREE_DIGITS_TIMES_TEN],
        records,
      ),
    ).toBe(2)
  })
})
