import { describe, expect, it } from 'vite-plus/test'
import { addition, calculationId, pairKey } from '../calculation/Calculation'
import { crossingTenAdditions } from '../calculation/crossingTen'
import type { CalculationRecord } from '../mastery/CalculationRecord'
import { activeStars, pickStar } from './pickStar'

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
    expect(activeStars(all, {}, today).map(calculationId)).toEqual(ids.slice(0, 8))
  })

  it('fait passer devant ceux qui n’ont pas encore été réussis', () => {
    const active = activeStars(all, { [ids[0]!]: warm }, today)
    expect(active.map(calculationId)).toEqual(ids.slice(1, 9))
  })

  it('laisse de côté les calculs sus et ceux réussis 3 fois aujourd’hui', () => {
    const active = activeStars(all, { [ids[0]!]: known, [ids[1]!]: rested }, today)
    expect(active.map(calculationId)).toEqual(ids.slice(2, 10))
  })

  it('propose toujours quelque chose quand tout est su', () => {
    const records = Object.fromEntries(ids.map((id) => [id, known]))
    expect(activeStars(all, records, today)).toHaveLength(36)
  })

  it('ne repose ni un calcul récent ni son miroir', () => {
    const recent = all.slice(0, 4).map(pairKey)
    const picked = pickStar(all, {}, today, recent, () => 0.9)
    expect(recent).not.toContain(pairKey(picked))
  })

  it('revient de temps en temps sur un calcul déjà réussi', () => {
    const picked = pickStar(all, { [ids[20]!]: warm }, today, [], () => 0)
    expect(calculationId(picked)).toBe(ids[20])
  })

  it('repose la paire la plus ancienne quand toutes viennent d’être posées', () => {
    const few = [addition(9, 2), addition(8, 4), addition(7, 6)]
    const recent = [addition(8, 4), addition(9, 2), addition(7, 6)].map(pairKey)
    const picked = pickStar(few, {}, today, recent, () => 0.9)

    expect(picked).toEqual(addition(8, 4))
  })

  it('tient compte de la dernière fois qu’une paire a été posée', () => {
    const two = [addition(9, 2), addition(8, 4)]
    const recent = [addition(9, 2), addition(8, 4), addition(9, 2)].map(pairKey)
    const picked = pickStar(two, {}, today, recent, () => 0)

    expect(picked).toEqual(addition(8, 4))
  })

  it('repose le seul calcul d’un parcours qui n’en a qu’un', () => {
    const one = [addition(9, 2)]
    const picked = pickStar(one, {}, today, one.map(pairKey), () => 0.5)

    expect(picked).toEqual(addition(9, 2))
  })
})
