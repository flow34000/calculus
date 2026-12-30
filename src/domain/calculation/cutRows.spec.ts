import { describe, expect, it } from 'vite-plus/test'
import { addition, multiplication } from './Calculation'
import { cutRows } from './cutRows'
import { strategyOf } from './strategy'

describe('couper les rangées', () => {
  it('coupe 3 rangées en 2 + 1 : 3 × 8 = 16 + 8', () => {
    expect(cutRows(multiplication(3, 8))).toEqual({
      rows: 3,
      columns: 8,
      top: 2,
      bottom: 1,
      topProduct: 16,
      bottomProduct: 8,
      product: 24,
    })
  })

  it('coupe 4 rangées en 2 + 2 : 4 × 8 = 16 + 16', () => {
    expect(cutRows(multiplication(4, 8))).toMatchObject({
      top: 2,
      bottom: 2,
      topProduct: 16,
      bottomProduct: 16,
      product: 32,
    })
  })

  it('coupe de 6 à 9 rangées en 5 + le reste : 7 × 8 = 40 + 16', () => {
    expect(cutRows(multiplication(7, 8))).toMatchObject({
      top: 5,
      bottom: 2,
      topProduct: 40,
      bottomProduct: 16,
      product: 56,
    })
    expect(cutRows(multiplication(9, 9))).toMatchObject({ top: 5, bottom: 4, product: 81 })
  })

  it.each([
    [3, 4, 3],
    [4, 3, 3],
    [8, 4, 4],
    [9, 3, 3],
    [8, 6, 6],
  ])('%i × %i se fait en %i rangées, quel que soit le sens posé', (left, right, rows) => {
    expect(cutRows(multiplication(left, right)).rows).toBe(rows)
  })

  it('est la stratégie des autres multiplications des tables de 3 à 9', () => {
    expect(strategyOf(multiplication(3, 8))).toBe('cutRows')
    expect(strategyOf(multiplication(9, 9))).toBe('cutRows')
  })

  it.each([
    addition(3, 8),
    multiplication(5, 8),
    multiplication(2, 8),
    multiplication(8, 10),
    multiplication(1, 3),
  ])('refuse %o', (calculation) => {
    expect(() => cutRows(calculation)).toThrow(RangeError)
  })

  it.each([multiplication(2, 8), multiplication(8, 11), multiplication(1, 3)])(
    'n’a aucune stratégie pour %o',
    (calculation) => {
      expect(() => strategyOf(calculation)).toThrow(RangeError)
    },
  )
})
