import type { CourseId } from '../domain/course/catalogue'
import type { Records } from '../domain/session/pickCalculation'
import type { Duration } from '../domain/session/sessionPlan'

export interface Progress {
  readonly duration: Duration
  /** Les parcours dont le test de départ a été passé, connus ou non de cette version. */
  readonly testedCourses: readonly string[]
  /** Le dernier parcours dont une mission a été lancée. */
  readonly lastCourse?: CourseId | undefined
  readonly records: Records
}

export const EMPTY_PROGRESS: Progress = {
  duration: 5,
  testedCourses: [],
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
