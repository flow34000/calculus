import { describe, expect, it } from 'vite-plus/test'
import {
  isKnown,
  NEW_RECORD,
  recordOutcome,
  starState,
  type Outcome,
  type CalculationRecord,
} from './CalculationRecord'

function after(...answers: [Outcome, string][]): CalculationRecord {
  return answers.reduce((record, [outcome, day]) => recordOutcome(record, outcome, day), NEW_RECORD)
}

const day1 = '2026-12-26'
const day2 = '2026-12-27'

describe('suivi d’un calcul', () => {
  it('est su après 3 réussites de suite sur 2 jours au moins', () => {
    const record = after(['correct', day1], ['correct', day1], ['correct', day2])
    expect(isKnown(record)).toBe(true)
    expect(starState(record)).toBe('known')
  })

  it('n’est pas su si les 3 réussites sont du même jour', () => {
    const record = after(['correct', day1], ['correct', day1], ['correct', day1])
    expect(isKnown(record)).toBe(false)
    expect(starState(record)).toBe('warm')
  })

  it('remet la série à zéro après une erreur', () => {
    const record = after(['correct', day1], ['correct', day1], ['incorrect', day2])
    expect(record.streak).toBe(0)
    expect(record.successDays).toEqual([])
  })

  it('ignore une réponse aidée', () => {
    const before = after(['correct', day1])
    expect(recordOutcome(before, 'helped', day2)).toEqual(before)
  })

  it('n’éteint jamais une étoile sur la carte', () => {
    const record = after(
      ['correct', day1],
      ['correct', day1],
      ['correct', day2],
      ['incorrect', day2],
    )
    expect(isKnown(record)).toBe(false)
    expect(starState(record)).toBe('known')
  })
})
