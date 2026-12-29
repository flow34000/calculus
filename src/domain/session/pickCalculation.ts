import type { Calculation } from '../calculation/Calculation'
import { calculationId, pairKey } from '../calculation/Calculation'
import {
  isKnown,
  NEW_RECORD,
  STREAK_TO_KNOW,
  type CalculationRecord,
} from '../mastery/CalculationRecord'

export type Records = Readonly<Record<string, CalculationRecord>>
/** Renvoie un nombre dans [0, 1[. */
export type Random = () => number

const ACTIVE_SIZE = 8
const MINIMUM_POOL = 4
const REVIEW_RATE = 0.3

function recordOf(records: Records, calculation: Calculation): CalculationRecord {
  return records[calculationId(calculation)] ?? NEW_RECORD
}

/**
 * Les calculs en cours d'apprentissage : ni sus, ni réussis assez de fois aujourd'hui.
 * Ceux qui n'ont pas de réussite en cours passent devant.
 */
export function activeCalculations(
  all: readonly Calculation[],
  records: Records,
  today: string,
): readonly Calculation[] {
  const toLearn = all.filter((calculation) => {
    const record = recordOf(records, calculation)
    const doneForToday = record.streak >= STREAK_TO_KNOW && record.successDays.includes(today)
    return !isKnown(record) && !doneForToday
  })
  if (toLearn.length === 0) return all
  const started = (c: Calculation) => Math.min(1, recordOf(records, c).streak)
  const active = toLearn.toSorted((a, b) => started(a) - started(b)).slice(0, ACTIVE_SIZE)
  if (active.length >= MINIMUM_POOL) return active
  const others = all.filter((c) => !active.includes(c))
  return [...active, ...others.slice(0, MINIMUM_POOL - active.length)]
}

/** Les calculs de la paire posée il y a le plus longtemps. */
function leastRecentlyAsked(
  all: readonly Calculation[],
  recentPairs: readonly string[],
): readonly Calculation[] {
  const askedAt = (c: Calculation) => recentPairs.lastIndexOf(pairKey(c))
  const oldest = Math.min(...all.map(askedAt))
  return all.filter((c) => askedAt(c) === oldest)
}

/**
 * `recentPairs` : les paires à ne pas reposer tout de suite, de la plus ancienne à la plus récente.
 * Un petit parcours peut les avoir toutes posées : la plus ancienne revient alors.
 */
export function pickCalculation(
  all: readonly Calculation[],
  records: Records,
  today: string,
  recentPairs: readonly string[],
  random: Random,
): Calculation {
  const active = activeCalculations(all, records, today)
  const review = all.filter((c) => recordOf(records, c).touched && !active.includes(c))
  const pool = review.length > 0 && random() < REVIEW_RATE ? review : active
  const fresh = (c: Calculation) => !recentPairs.includes(pairKey(c))
  const unasked = pool.some(fresh) ? pool.filter(fresh) : all.filter(fresh)
  const candidates = unasked.length > 0 ? unasked : leastRecentlyAsked(all, recentPairs)
  return candidates[Math.floor(random() * candidates.length)]!
}
