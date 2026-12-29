import { describe, expect, it } from 'vite-plus/test'
import { calculationId, pairKey } from '../calculation/Calculation'
import { crossingTenAdditions } from '../calculation/crossingTen'
import type { CalculationRecord } from '../mastery/CalculationRecord'
import { activeCalculations, pickCalculation } from './pickCalculation'

const all = crossingTenAdditions()
const ids = all.map(calculationId)
const today = '2026-12-26'
const warm: CalculationRecord = { streak: 1, successDays: [today], touched: true, lit: false }
const rested: CalculationRecord = { ...warm, streak: 3 }
const known: CalculationRecord = {
  streak: 3,
  successDays: ['2026-12-25', today],
  touched: true,
  lit: true,
}

describe('choix des calculs', () => {
  it('travaille 8 calculs à la fois', () => {
    expect(activeCalculations(all, {}, today).map(calculationId)).toEqual(ids.slice(0, 8))
  })

  it('fait passer devant ceux qui n’ont pas encore été réussis', () => {
    const active = activeCalculations(all, { [ids[0]!]: warm }, today)
    expect(active.map(calculationId)).toEqual(ids.slice(1, 9))
  })

  it('laisse de côté les calculs sus et ceux réussis 3 fois aujourd’hui', () => {
    const active = activeCalculations(all, { [ids[0]!]: known, [ids[1]!]: rested }, today)
    expect(active.map(calculationId)).toEqual(ids.slice(2, 10))
  })

  it('propose toujours quelque chose quand tout est su', () => {
    const records = Object.fromEntries(ids.map((id) => [id, known]))
    expect(activeCalculations(all, records, today)).toHaveLength(36)
  })

  it('ne repose ni un calcul récent ni son miroir', () => {
    const recent = all.slice(0, 4).map(pairKey)
    const picked = pickCalculation(all, {}, today, recent, () => 0.9)
    expect(recent).not.toContain(pairKey(picked))
  })

  it('revient de temps en temps sur un calcul déjà réussi', () => {
    const picked = pickCalculation(all, { [ids[20]!]: warm }, today, [], () => 0)
    expect(calculationId(picked)).toBe(ids[20])
  })
})
