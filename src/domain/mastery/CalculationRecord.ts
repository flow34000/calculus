export interface CalculationRecord {
  /** Réussites de suite, sans aide. */
  readonly streak: number
  /** Jours distincts de la série en cours (au plus 2). */
  readonly successDays: readonly string[]
  /** Au moins une réussite un jour : l'étoile « chauffe ». */
  readonly touched: boolean
  /** A été su un jour : l'étoile reste allumée sur la carte. */
  readonly lit: boolean
}

export type Outcome = 'correct' | 'incorrect' | 'helped'
export type StarState = 'new' | 'warm' | 'known'

export const STREAK_TO_KNOW = 3
export const DAYS_TO_KNOW = 2

export const NEW_RECORD: CalculationRecord = {
  streak: 0,
  successDays: [],
  touched: false,
  lit: false,
}

export function recordOutcome(
  record: CalculationRecord,
  outcome: Outcome,
  day: string,
): CalculationRecord {
  if (outcome === 'helped') return record
  if (outcome === 'incorrect') return { ...record, streak: 0, successDays: [] }

  const successDays = record.successDays.includes(day)
    ? record.successDays
    : [...record.successDays, day].slice(-DAYS_TO_KNOW)
  const next = { ...record, streak: record.streak + 1, successDays, touched: true }
  return { ...next, lit: record.lit || isKnown(next) }
}

export function isKnown({ streak, successDays }: CalculationRecord): boolean {
  return streak >= STREAK_TO_KNOW && successDays.length >= DAYS_TO_KNOW
}

export function starState({ lit, touched }: CalculationRecord): StarState {
  if (lit) return 'known'
  return touched ? 'warm' : 'new'
}
