import { describe, expect, it } from 'vite-plus/test'
import {
  addition,
  calculationId,
  gapOf,
  multiplication,
  pairKey,
  resultOf,
  subtraction,
  written,
} from './Calculation'
import { strategyOf } from './strategy'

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

  it('donne le produit d’une multiplication, écrit avec « × »', () => {
    const calculation = multiplication(12, 3)

    expect(resultOf(calculation)).toBe(36)
    expect(written(calculation)).toBe('12 × 3')
  })

  it('enregistre chaque calcul sous sa clé, dans l’ordre écrit', () => {
    expect(calculationId(addition(8, 5))).toBe('8+5')
    expect(calculationId(subtraction(13, 5))).toBe('13−5')
    expect(calculationId(multiplication(12, 3))).toBe('12×3')
    expect(calculationId(multiplication(3, 12))).toBe('3×12')
  })

  it('réunit les deux sens d’une multiplication dans une paire, distincte de l’addition', () => {
    expect(pairKey(multiplication(12, 3))).toBe(pairKey(multiplication(3, 12)))
    expect(pairKey(multiplication(12, 3))).not.toBe(pairKey(addition(12, 3)))
  })

  it('refuse le calcul à trou et la stratégie pour une multiplication', () => {
    expect(() => gapOf(multiplication(7, 8))).toThrow(RangeError)
    expect(() => strategyOf(multiplication(7, 8))).toThrow(RangeError)
  })
})
