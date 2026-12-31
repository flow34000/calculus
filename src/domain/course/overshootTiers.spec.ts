import { describe, expect, it } from 'vite-plus/test'
import {
  ADD_EIGHT_OR_NINE,
  ADD_EIGHT_OR_NINE_PAST_HUNDRED,
  ADD_EIGHTEEN_TO_THIRTY_NINE,
  ADD_EIGHTEEN_TO_THIRTY_NINE_PAST_HUNDRED,
  REMOVE_EIGHT_OR_NINE,
  REMOVE_EIGHT_OR_NINE_PAST_HUNDRED,
  REMOVE_EIGHTEEN_TO_THIRTY_NINE,
  REMOVE_EIGHTEEN_TO_THIRTY_NINE_PAST_HUNDRED,
} from './overshootTiers'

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

  it.each([
    { tier: ADD_EIGHT_OR_NINE_PAST_HUNDRED, added: [8, 9], starts: 8, smallest: 92 },
    {
      tier: ADD_EIGHTEEN_TO_THIRTY_NINE_PAST_HUNDRED,
      added: [18, 19, 28, 29, 38, 39],
      starts: 32,
      smallest: 62,
    },
  ])('$tier.name : le grand saut arrive à 100 ou plus', (expected) => {
    const calculations = drawable(expected.tier)
    const starts = sorted(calculations.map((c) => c.left))

    expect(sorted(calculations.map((c) => c.right))).toEqual(expected.added)
    expect(starts.filter((start) => start % 10 < 2)).toEqual([])
    expect([starts.length, starts[0], starts.at(-1)]).toEqual([
      expected.starts,
      expected.smallest,
      99,
    ])
    expect(calculations.filter((c) => c.left + Math.ceil(c.right / 10) * 10 < 100)).toEqual([])
  })

  it('« + 8 ou 9, en passant 100 » n’a que 16 calculs', () => {
    const calculations = drawable(ADD_EIGHT_OR_NINE_PAST_HUNDRED)

    expect(new Set(calculations.map((c) => `${c.left}+${c.right}`)).size).toBe(16)
  })

  it('ne tire pas un départ à éviter', () => {
    const starts = drawable(ADD_EIGHT_OR_NINE, [47, 48]).map((c) => c.left)

    expect(starts).not.toContain(47)
    expect(starts).not.toContain(48)
  })

  it('a les noms de la carte, et des clés qui ne changent pas', () => {
    const tiers = [
      ADD_EIGHT_OR_NINE,
      ADD_EIGHTEEN_TO_THIRTY_NINE,
      ADD_EIGHT_OR_NINE_PAST_HUNDRED,
      ADD_EIGHTEEN_TO_THIRTY_NINE_PAST_HUNDRED,
    ]
    expect(tiers.map((t) => [t.id, t.name])).toEqual([
      ['palier:ajout-8-9', '+ 8 ou 9'],
      ['palier:ajout-18-39', '+ 18 à 39'],
      ['palier:ajout-8-9-passe-100', '+ 8 ou 9, en passant 100'],
      ['palier:ajout-18-39-passe-100', '+ 18 à 39, en passant 100'],
    ])
  })
})

describe('paliers « aller trop loin puis revenir », en retirant', () => {
  /** Où arrive le grand saut : 30 retirés pour 29. */
  const landing = (c: { left: number; right: number }) => c.left - Math.ceil(c.right / 10) * 10

  it.each([
    { tier: REMOVE_EIGHT_OR_NINE, removed: [8, 9], starts: 71, smallest: 11 },
    {
      tier: REMOVE_EIGHTEEN_TO_THIRTY_NINE,
      removed: [18, 19, 28, 29, 38, 39],
      starts: 64,
      smallest: 20,
    },
  ])('$tier.name : des soustractions qui partent de moins de 100', (expected) => {
    const calculations = drawable(expected.tier)
    const starts = sorted(calculations.map((c) => c.left))

    expect(new Set(calculations.map((c) => c.operator))).toEqual(new Set(['subtract']))
    expect(sorted(calculations.map((c) => c.right))).toEqual(expected.removed)
    // De 11 à 99, ni par 8 ni par 9, et plus grand que le nombre retiré.
    expect(starts.filter((start) => start % 10 >= 8)).toEqual([])
    expect(calculations.filter((c) => c.left <= c.right)).toEqual([])
    expect([starts.length, starts[0], starts.at(-1)]).toEqual([
      expected.starts,
      expected.smallest,
      97,
    ])
  })

  it.each([
    { tier: REMOVE_EIGHT_OR_NINE_PAST_HUNDRED, removed: [8, 9], starts: 8, largest: 107 },
    {
      tier: REMOVE_EIGHTEEN_TO_THIRTY_NINE_PAST_HUNDRED,
      removed: [18, 19, 28, 29, 38, 39],
      starts: 32,
      largest: 137,
    },
  ])('$tier.name : d’au moins 100, le grand saut arrive sous 100', (expected) => {
    const calculations = drawable(expected.tier)
    const starts = sorted(calculations.map((c) => c.left))

    expect(sorted(calculations.map((c) => c.right))).toEqual(expected.removed)
    expect(starts.filter((start) => start % 10 >= 8)).toEqual([])
    expect([starts.length, starts[0], starts.at(-1)]).toEqual([
      expected.starts,
      100,
      expected.largest,
    ])
    expect(calculations.filter((c) => landing(c) >= 100)).toEqual([])
  })

  it('« − 8 ou 9, en passant 100 » n’a que 16 calculs', () => {
    const calculations = drawable(REMOVE_EIGHT_OR_NINE_PAST_HUNDRED)

    expect(new Set(calculations.map((c) => `${c.left}−${c.right}`)).size).toBe(16)
  })

  it('a les noms de la carte, et des clés qui ne changent pas', () => {
    const tiers = [
      REMOVE_EIGHT_OR_NINE,
      REMOVE_EIGHTEEN_TO_THIRTY_NINE,
      REMOVE_EIGHT_OR_NINE_PAST_HUNDRED,
      REMOVE_EIGHTEEN_TO_THIRTY_NINE_PAST_HUNDRED,
    ]
    expect(tiers.map((t) => [t.id, t.name])).toEqual([
      ['palier:retrait-8-9', '− 8 ou 9'],
      ['palier:retrait-18-39', '− 18 à 39'],
      ['palier:retrait-8-9-passe-100', '− 8 ou 9, en passant 100'],
      ['palier:retrait-18-39-passe-100', '− 18 à 39, en passant 100'],
    ])
  })
})
