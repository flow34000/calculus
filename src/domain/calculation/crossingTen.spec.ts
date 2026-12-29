import { describe, expect, it } from 'vite-plus/test'
import { crossingTenAdditions } from './crossingTen'
import { addition, calculationId, pairKey, resultOf } from './Calculation'

describe('additions qui passent la dizaine', () => {
  const all = crossingTenAdditions()

  it('sont 36, toutes différentes, à deux chiffres au résultat', () => {
    expect(new Set(all.map(calculationId)).size).toBe(36)
    expect(all.every((c) => c.left <= 9 && c.right <= 9 && resultOf(c) >= 11)).toBe(true)
  })

  it('commencent mélangées : plusieurs familles, plusieurs résultats, aucun miroir', () => {
    const first = all.slice(0, 8)
    expect(new Set(first.map((c) => c.left)).size).toBeGreaterThanOrEqual(4)
    expect(new Set(first.map(resultOf)).size).toBeGreaterThanOrEqual(4)
    expect(new Set(first.map(pairKey)).size).toBe(8)
  })

  it('reconnaît un calcul et son miroir', () => {
    expect(pairKey(addition(2, 9))).toBe(pairKey(addition(9, 2)))
  })
})
