import { describe, expect, it, vi } from 'vite-plus/test'
import { useTypedNumber } from './useTypedNumber'

function keypad(maxDigits?: number) {
  const number = useTypedNumber(maxDigits)
  return { ...number, press: (...digits: number[]) => digits.forEach(number.type) }
}

describe('saisie au pavé', () => {
  it('garde les 2 derniers chiffres tapés', () => {
    const { typed, press } = keypad()
    press(1, 2, 3)

    expect(typed.value).toBe('23')
  })

  it.each([
    [[1, 0, 0], 100],
    [[9, 9, 9, 0, 0, 0], 999000],
  ])('accepte une réponse plus longue quand on la demande : %j', (digits, value) => {
    const { press, submit } = keypad(6)
    const send = vi.fn()
    press(...digits)
    submit(send)

    expect(send).toHaveBeenCalledWith(value)
  })

  it('garde les derniers chiffres au-delà de la longueur demandée', () => {
    const { typed, press } = keypad(6)
    press(1, 2, 3, 4, 5, 6, 7)

    expect(typed.value).toBe('234567')
  })

  it('remplace la valeur validée à la frappe suivante', () => {
    const { typed, press, submit } = keypad(6)
    press(1, 0, 0)
    submit(() => {})
    expect(typed.value).toBe('100')
    press(4)

    expect(typed.value).toBe('4')
  })
})
