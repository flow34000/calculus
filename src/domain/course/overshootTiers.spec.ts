import { describe, expect, it } from 'vite-plus/test'
import { ADD_EIGHT_OR_NINE, ADD_EIGHTEEN_TO_THIRTY_NINE } from './overshootTiers'

/** Tous les calculs qu'un palier peut donner, en balayant le hasard. */
function drawable(tier: typeof ADD_EIGHT_OR_NINE, avoid?: readonly number[]) {
  const steps = Array.from({ length: 200 }, (_, i) => i / 200)
  return steps.flatMap((first) =>
    steps.map((second) => {
      const draws = [first, second]
      return tier.draw(() => draws.shift()!, avoid)
    }),
  )
}

const sorted = (numbers: readonly number[]) => [...new Set(numbers)].toSorted((a, b) => a - b)

describe('paliers « aller trop loin puis revenir »', () => {
  it.each([
    { tier: ADD_EIGHT_OR_NINE, added: [8, 9], starts: 64, largest: 89 },
    { tier: ADD_EIGHTEEN_TO_THIRTY_NINE, added: [18, 19, 28, 29, 38, 39], starts: 56, largest: 79 },
  ])('$tier.name : des additions dont le grand saut reste sous 100', (expected) => {
    const calculations = drawable(expected.tier)
    const starts = sorted(calculations.map((c) => c.left))

    expect(new Set(calculations.map((c) => c.operator))).toEqual(new Set(['add']))
    expect(sorted(calculations.map((c) => c.right))).toEqual(expected.added)
    // De 11 à 99, ni par 0 ni par 1.
    expect(starts.filter((start) => start % 10 < 2)).toEqual([])
    expect([starts.length, starts[0], starts.at(-1)]).toEqual([
      expected.starts,
      12,
      expected.largest,
    ])
    expect(calculations.filter((c) => c.left + Math.ceil(c.right / 10) * 10 >= 100)).toEqual([])
  })

  it('ne tire pas un départ à éviter', () => {
    const starts = drawable(ADD_EIGHT_OR_NINE, [47, 48]).map((c) => c.left)

    expect(starts).not.toContain(47)
    expect(starts).not.toContain(48)
  })

  it('a les noms de la carte, et des clés qui ne changent pas', () => {
    expect([ADD_EIGHT_OR_NINE, ADD_EIGHTEEN_TO_THIRTY_NINE].map((t) => [t.id, t.name])).toEqual([
      ['palier:ajout-8-9', '+ 8 ou 9'],
      ['palier:ajout-18-39', '+ 18 à 39'],
    ])
  })
})
