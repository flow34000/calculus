import { recentKey, starId, type Star } from '../course/Star'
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

function recordOf(records: Records, star: Star): CalculationRecord {
  return records[starId(star)] ?? NEW_RECORD
}

/**
 * Les étoiles en cours d'apprentissage : ni sues, ni réussies assez de fois aujourd'hui.
 * Celles qui n'ont pas de réussite en cours passent devant.
 */
export function activeStars<S extends Star>(
  all: readonly S[],
  records: Records,
  today: string,
): readonly S[] {
  const toLearn = all.filter((star) => {
    const record = recordOf(records, star)
    const doneForToday = record.streak >= STREAK_TO_KNOW && record.successDays.includes(today)
    return !isKnown(record) && !doneForToday
  })
  if (toLearn.length === 0) return all
  const started = (star: S) => Math.min(1, recordOf(records, star).streak)
  const active = toLearn.toSorted((a, b) => started(a) - started(b)).slice(0, ACTIVE_SIZE)
  if (active.length >= MINIMUM_POOL) return active
  const others = all.filter((c) => !active.includes(c))
  return [...active, ...others.slice(0, MINIMUM_POOL - active.length)]
}

/** Les étoiles de la clé posée il y a le plus longtemps. */
function leastRecentlyAsked<S extends Star>(
  all: readonly S[],
  recentKeys: readonly string[],
): readonly S[] {
  const askedAt = (star: S) => recentKeys.lastIndexOf(recentKey(star))
  const oldest = Math.min(...all.map(askedAt))
  return all.filter((c) => askedAt(c) === oldest)
}

/**
 * `recentKeys` : ce qu'il ne faut pas reposer tout de suite (voir `recentKey`), du plus ancien au
 * plus récent. Un petit parcours peut avoir tout posé : le plus ancien revient alors.
 */
export function pickStar<S extends Star>(
  all: readonly S[],
  records: Records,
  today: string,
  recentKeys: readonly string[],
  random: Random,
): S {
  const active = activeStars(all, records, today)
  const review = all.filter((c) => recordOf(records, c).touched && !active.includes(c))
  const pool = review.length > 0 && random() < REVIEW_RATE ? review : active
  const fresh = (star: S) => !recentKeys.includes(recentKey(star))
  const unasked = pool.some(fresh) ? pool.filter(fresh) : all.filter(fresh)
  const candidates = unasked.length > 0 ? unasked : leastRecentlyAsked(all, recentKeys)
  return candidates[Math.floor(random() * candidates.length)]!
}
