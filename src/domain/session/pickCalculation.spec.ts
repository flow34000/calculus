import { describe, expect, it } from 'vite-plus/test'
import { calculationId, crossingTenAdditions } from '../calculation/crossingTen'
import { NEW_RECORD, type CalculationRecord } from '../mastery/CalculationRecord'
import { activeCalculations, pickCalculation } from './pickCalculation'

const all = crossingTenAdditions()
const today = '2026-12-26'
const rested: CalculationRecord = { streak: 3, successDays: [today], touched: true, lit: false }
const known: CalculationRecord = {
  streak: 3,
  successDays: ['2026-12-25', today],
  touched: true,
  lit: true,
}

describe('choix des calculs', () => {
  it('travaille 5 calculs à la fois, dans l’ordre de la route', () => {
    expect(activeCalculations(all, {}, today).map(calculationId)).toEqual([
      '9+2',
      '2+9',
      '9+3',
      '3+9',
      '9+4',
    ])
  })

  it('laisse de côté les calculs sus et ceux réussis 3 fois aujourd’hui', () => {
    const active = activeCalculations(all, { '9+2': known, '2+9': rested }, today)
    expect(active.map(calculationId)).toEqual(['9+3', '3+9', '9+4', '4+9', '9+5'])
  })

  it('les reprend le lendemain pour confirmer', () => {
    const active = activeCalculations(all, { '9+2': rested }, '2026-12-27')
    expect(calculationId(active[0]!)).toBe('9+2')
  })

  it('propose toujours quelque chose quand tout est su', () => {
    const records = Object.fromEntries(all.map((c) => [calculationId(c), known]))
    expect(activeCalculations(all, records, today)).toHaveLength(36)
  })

  it('ne repose pas la même question deux fois de suite', () => {
    const picked = pickCalculation(all, { '9+2': NEW_RECORD }, today, '9+2', () => 0)
    expect(calculationId(picked)).toBe('2+9')
  })

  it('révise de temps en temps un calcul su', () => {
    const picked = pickCalculation(all, { '8+3': known }, today, undefined, () => 0.1)
    expect(calculationId(picked)).toBe('8+3')
  })
})
