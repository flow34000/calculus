import {
  COURSES,
  WORLDS,
  type Course,
  type CourseId,
  type WorldId,
} from '../domain/course/catalogue'

/** Un parcours tel que l'application le présente. */
export interface Place {
  readonly course: Course
  readonly worldPath: string
  readonly mapPath: string
  readonly missionPath: string
}

/** Un monde tel que l'application le présente. */
export interface WorldPlace {
  readonly id: WorldId
  readonly title: string
  readonly path: string
  readonly places: readonly Place[]
}

const WORLD_PATHS: Record<WorldId, string> = { moon: '/lune', earth: '/terre', mars: '/mars' }
const COURSE_SLUGS: Record<CourseId, string> = {
  addition: 'completer',
  addNearTens: 'ajouter',
  subtraction: 'redescendre',
  missingPart: 'manque',
  subtractNearTens: 'retirer',
  timesFive: 'cinq',
  timesThreeFour: 'trois-quatre',
  timesSixToNine: 'six-neuf',
  timesTenHundred: 'dix-cent',
}

export const PLACES: readonly Place[] = COURSES.map((course) => {
  const worldPath = WORLD_PATHS[course.world]
  const mapPath = `${worldPath}/${COURSE_SLUGS[course.id]}`
  return { course, worldPath, mapPath, missionPath: `${mapPath}/mission` }
})

/** Les mondes qui ont au moins un parcours, dans l'ordre d'affichage. */
export const WORLD_PLACES: readonly WorldPlace[] = (Object.keys(WORLDS) as WorldId[])
  .map((id) => ({
    id,
    title: WORLDS[id].title,
    path: WORLD_PATHS[id],
    places: PLACES.filter((place) => place.course.world === id),
  }))
  .filter((world) => world.places.length > 0)
