import { describe, expect, it } from 'vite-plus/test'
import { calculationId, crossingTenAdditions } from './crossingTen'
import { resultOf } from './Calculation'

describe('additions qui passent la dizaine', () => {
  const all = crossingTenAdditions()

  it('sont 36, toutes différentes, à deux chiffres au résultat', () => {
    expect(new Set(all.map(calculationId)).size).toBe(36)
    expect(all.every((c) => c.left <= 9 && c.right <= 9 && resultOf(c) >= 11)).toBe(true)
  })

  it('commencent par la famille du 9, chaque paire commutative côte à côte', () => {
    expect(all.slice(0, 5).map(calculationId)).toEqual(['9+2', '2+9', '9+3', '3+9', '9+4'])
  })
})
