import { describe, expect, it } from 'vite-plus/test'
import {
  addition,
  calculationId,
  gapOf,
  inEitherOrder,
  multiplication,
  pairKey,
  resultOf,
  subtraction,
  written,
} from './Calculation'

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

  it('enregistre une addition ou une soustraction sous sa clé, dans l’ordre écrit', () => {
    expect(calculationId(addition(8, 5))).toBe('8+5')
    expect(calculationId(addition(5, 8))).toBe('5+8')
    expect(calculationId(subtraction(13, 5))).toBe('13−5')
  })

  it('enregistre les deux sens d’une multiplication sous la même clé', () => {
    expect(calculationId(multiplication(5, 8))).toBe('5×8')
    expect(calculationId(multiplication(8, 5))).toBe('5×8')
  })

  it('pose une multiplication dans un sens tiré au sort', () => {
    expect(written(inEitherOrder(multiplication(5, 8), () => 0.2))).toBe('8 × 5')
    expect(written(inEitherOrder(multiplication(5, 8), () => 0.7))).toBe('5 × 8')
  })

  it('pose les autres calculs tels quels, sans rien tirer au sort', () => {
    const random = () => {
      throw new Error('aucun tirage attendu')
    }

    expect(inEitherOrder(addition(8, 5), random)).toEqual(addition(8, 5))
    expect(inEitherOrder(subtraction(13, 5), random)).toEqual(subtraction(13, 5))
  })

  it('cache le second facteur d’une multiplication à trou', () => {
    expect(gapOf(multiplication(8, 5))).toEqual({ known: 8, sign: '×', hidden: 5, total: 40 })
  })

  it('complète une addition ou une soustraction à trou avec « + »', () => {
    expect(gapOf(addition(8, 5))).toEqual({ known: 8, sign: '+', hidden: 5, total: 13 })
    expect(gapOf(subtraction(12, 9))).toEqual({ known: 9, sign: '+', hidden: 3, total: 12 })
  })

  it('réunit les deux sens d’une multiplication dans une paire, distincte de l’addition', () => {
    expect(pairKey(multiplication(12, 3))).toBe(pairKey(multiplication(3, 12)))
    expect(pairKey(multiplication(12, 3))).not.toBe(pairKey(addition(12, 3)))
  })
})
