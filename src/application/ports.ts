import type { Records } from '../domain/session/pickCalculation'
import type { Duration } from '../domain/session/sessionPlan'

export interface Progress {
  readonly duration: Duration
  readonly records: Records
}

export const EMPTY_PROGRESS: Progress = { duration: 5, records: {} }

export interface ProgressRepository {
  load(): Progress
  save(progress: Progress): void
  /** Vrai si une sauvegarde existait mais n'a pas pu être relue (elle est conservée de côté). */
  hasUnreadableData(): boolean
}

export interface Clock {
  now(): number
  /** Date locale au format AAAA-MM-JJ. */
  today(): string
}
