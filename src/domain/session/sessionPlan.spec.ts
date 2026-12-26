import { describe, expect, it } from 'vite-plus/test'
import { phaseAt } from './sessionPlan'

const minutes = (value: number) => value * 60_000

describe('déroulé d’une séance', () => {
  it('répartit 10 minutes en 2, 4, 3 et 1', () => {
    expect([0, 2, 6, 9].map((m) => phaseAt(10, minutes(m)))).toEqual([
      'see',
      'understand',
      'practise',
      'review',
    ])
  })

  it('divise les durées par deux pour 5 minutes', () => {
    expect([0, 1, 3, 4.5].map((m) => phaseAt(5, minutes(m)))).toEqual([
      'see',
      'understand',
      'practise',
      'review',
    ])
  })
})
