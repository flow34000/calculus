import {
  ADDITION,
  MISSING_PART,
  SUBTRACTION,
  type Destination,
} from '../domain/destination/Destination'

/** Une destination telle que l'application la présente. */
export interface Place {
  readonly destination: Destination
  /** Le nom de son onglet. */
  readonly title: string
  /** Son nom parmi les parcours d'un même onglet. */
  readonly course?: string
  readonly mapPath: string
  readonly missionPath: string
}

/** Dans l'ordre des onglets, puis des parcours. La première s'affiche à l'ouverture. */
export const PLACES: readonly Place[] = [
  { destination: ADDITION, title: 'Cap sur la Lune', mapPath: '/', missionPath: '/mission' },
  {
    destination: SUBTRACTION,
    title: 'Retour sur Terre',
    course: 'Redescendre à 10',
    mapPath: '/terre',
    missionPath: '/terre/mission',
  },
  {
    destination: MISSING_PART,
    title: 'Retour sur Terre',
    course: 'Trouver ce qui manque',
    mapPath: '/terre/manque',
    missionPath: '/terre/manque/mission',
  },
]

/** Un onglet par titre, qui ouvre son premier parcours. */
export const TABS: readonly Place[] = PLACES.filter(
  (place, index) => PLACES.findIndex((other) => other.title === place.title) === index,
)

/** Les parcours à choisir sous un onglet : aucun s'il n'y en a qu'un. */
export function coursesOf({ title }: Place): readonly Place[] {
  const courses = PLACES.filter((place) => place.title === title)
  return courses.length > 1 ? courses : []
}
