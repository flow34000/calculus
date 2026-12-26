import { ADDITION, SUBTRACTION, type Destination } from '../domain/destination/Destination'

/** Une destination telle que l'application la présente. */
export interface Place {
  readonly destination: Destination
  readonly title: string
  readonly mapPath: string
  readonly missionPath: string
}

/** Dans l'ordre des onglets. La première s'affiche à l'ouverture. */
export const PLACES: readonly Place[] = [
  { destination: ADDITION, title: 'Cap sur la Lune', mapPath: '/', missionPath: '/mission' },
  {
    destination: SUBTRACTION,
    title: 'Retour sur Terre',
    mapPath: '/terre',
    missionPath: '/terre/mission',
  },
]
