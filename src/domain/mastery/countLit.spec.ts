import { describe, expect, it } from 'vite-plus/test'
import { TWO_DIGITS, THREE_DIGITS } from '../course/testing/tiers'
import { addition } from '../calculation/Calculation'
import { countLit } from './countLit'

describe('compteur d’étoiles', () => {
  const lit = { streak: 3, successDays: ['a', 'b'], touched: true, lit: true }

  it('compte ensemble les étoiles de calculs et de paliers', () => {
    const records = { '9+2': lit, 'palier:essai-deux-chiffres': lit }

    expect(countLit([addition(9, 2), addition(8, 4), TWO_DIGITS, THREE_DIGITS], records)).toBe(2)
  })
})
