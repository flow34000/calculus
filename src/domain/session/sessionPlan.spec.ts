import { describe, expect, it } from 'vite-plus/test'
import { phaseAt } from './sessionPlan'

const minutes = (value: number) => value * 60_000

describe('déroulé d’une séance', () => {
  it('répartit 10 minutes en 2, 4, 3 et 1', () => {
    expect([0, 2, 6, 9].map((m) => phaseAt(10, minutes(m), true))).toEqual([
      'see',
      'understand',
      'practise',
      'review',
    ])
  })

  it('divise les durées par deux pour 5 minutes', () => {
    expect([0, 1, 3, 4.5].map((m) => phaseAt(5, minutes(m), true))).toEqual([
      'see',
      'understand',
      'practise',
      'review',
    ])
  })

  it('sans « voir », donne son temps à « s’exercer » : 4, 5 et 1 minutes', () => {
    expect([0, 3.9, 4, 8.9, 9].map((m) => phaseAt(10, minutes(m), false))).toEqual([
      'understand',
      'understand',
      'practise',
      'practise',
      'review',
    ])
  })

  it('sans « voir », répartit 5 minutes en 2, 2 min 30 et 30 secondes', () => {
    expect([0, 1.9, 2, 4.4, 4.5].map((m) => phaseAt(5, minutes(m), false))).toEqual([
      'understand',
      'understand',
      'practise',
      'practise',
      'review',
    ])
  })

  it('donne à « s’exercer » le temps qu’un parcours retire à « comprendre »', () => {
    // Sur 10 minutes : 2 pour comprendre, 7 pour s’exercer, 1 pour faire le point.
    expect([0, 1.9, 2, 8.9, 9].map((m) => phaseAt(10, minutes(m), false, 2))).toEqual([
      'understand',
      'understand',
      'practise',
      'practise',
      'review',
    ])
    expect([0.9, 1, 4.4, 4.5].map((m) => phaseAt(5, minutes(m), false, 2))).toEqual([
      'understand',
      'practise',
      'practise',
      'review',
    ])
  })

  it('le donne aussi à « s’exercer » quand le parcours a « voir »', () => {
    expect([2, 3.9, 4, 8.9, 9].map((m) => phaseAt(10, minutes(m), true, 2))).toEqual([
      'understand',
      'understand',
      'practise',
      'practise',
      'review',
    ])
  })
})
