import type { Records } from '../domain/session/pickCalculation'
import type { Duration } from '../domain/session/sessionPlan'

export interface Progress {
  readonly duration: Duration
  /** Le test de départ de l'addition a été passé. */
  readonly tested: boolean
  /** Le test de départ de la soustraction, en redescendant à 10, a été passé. */
  readonly subtractionTested: boolean
  /** Le test de départ de la soustraction, en cherchant ce qui manque, a été passé. */
  readonly missingPartTested: boolean
  readonly records: Records
}

export const EMPTY_PROGRESS: Progress = {
  duration: 5,
  tested: false,
  subtractionTested: false,
  missingPartTested: false,
  records: {},
}

export interface ProgressRepository {
  load(): Progress
  save(progress: Progress): void
  /** Met en place une progression venue d'ailleurs. */
  replace(progress: Progress): void
  /** Efface tout ce qui est enregistré, comme au premier lancement. */
  reset(): void
  /** Vrai si une sauvegarde existait mais n'a pas pu être relue (elle est conservée de côté). */
  hasUnreadableData(): boolean
}

export interface Clock {
  now(): number
  /** Date locale au format AAAA-MM-JJ. */
  today(): string
}
