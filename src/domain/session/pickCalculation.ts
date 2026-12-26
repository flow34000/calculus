import type { Calculation } from '../calculation/Calculation'
import { calculationId } from '../calculation/crossingTen'
import {
  isKnown,
  NEW_RECORD,
  STREAK_TO_KNOW,
  type CalculationRecord,
} from '../mastery/CalculationRecord'

export type Records = Readonly<Record<string, CalculationRecord>>
/** Renvoie un nombre dans [0, 1[. */
export type Random = () => number

const ACTIVE_SIZE = 5
const REVIEW_RATE = 0.2

/** Les calculs en cours d'apprentissage : ni sus, ni déjà réussis assez de fois aujourd'hui. */
export function activeCalculations(
  all: readonly Calculation[],
  records: Records,
  today: string,
): readonly Calculation[] {
  const toLearn = all.filter((calculation) => {
    const record = records[calculationId(calculation)] ?? NEW_RECORD
    const doneForToday = record.streak >= STREAK_TO_KNOW && record.successDays.includes(today)
    return !isKnown(record) && !doneForToday
  })
  if (toLearn.length === 0) return all
  if (toLearn.length > 1) return toLearn.slice(0, ACTIVE_SIZE)
  // Un seul calcul restant : on l'accompagne pour ne pas le répéter en boucle.
  return [...toLearn, ...all.filter((c) => !toLearn.includes(c)).slice(0, ACTIVE_SIZE - 1)]
}

export function pickCalculation(
  all: readonly Calculation[],
  records: Records,
  today: string,
  previousId: string | undefined,
  random: Random,
): Calculation {
  const known = all.filter((c) => isKnown(records[calculationId(c)] ?? NEW_RECORD))
  const review = known.length > 0 && random() < REVIEW_RATE
  const pool = review ? known : activeCalculations(all, records, today)
  const others = pool.filter((c) => calculationId(c) !== previousId)
  const candidates = others.length > 0 ? others : pool
  return candidates[Math.floor(random() * candidates.length)]!
}
