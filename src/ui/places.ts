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
  /** Le nom de son onglet : celui de son monde. */
  readonly title: string
  readonly mapPath: string
  readonly missionPath: string
}

/** La première carte s'affiche à l'ouverture. */
const MAP_PATHS: Record<CourseId, string> = {
  addition: '/',
  subtraction: '/terre',
  missingPart: '/terre/manque',
}

export const PLACES: readonly Place[] = COURSES.map((course) => {
  const mapPath = MAP_PATHS[course.id]
  const missionPath = `${mapPath === '/' ? '' : mapPath}/mission`
  return { course, title: WORLDS[course.world].title, mapPath, missionPath }
})

const placesIn = (world: WorldId) => PLACES.filter((place) => place.course.world === world)

/** Un onglet par monde, qui ouvre son premier parcours. */
export const TABS: readonly Place[] = (Object.keys(WORLDS) as WorldId[]).flatMap((world) =>
  placesIn(world).slice(0, 1),
)

/** Les parcours à choisir sous un onglet : aucun s'il n'y en a qu'un. */
export function coursesOf({ course }: Place): readonly Place[] {
  const places = placesIn(course.world)
  return places.length > 1 ? places : []
}
