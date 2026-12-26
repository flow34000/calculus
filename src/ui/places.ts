import { ADDITION, SUBTRACTION, type Destination } from '../domain/destination/Destination'

/** Une destination telle que l'application la présente. */
export interface Place {
  readonly destination: Destination
  readonly title: string
  /** Chemin de sa carte. */
  readonly map: string
  readonly mission: string
}

/** Dans l'ordre des onglets. La première s'affiche à l'ouverture. */
export const PLACES: readonly Place[] = [
  { destination: ADDITION, title: 'Cap sur la Lune', map: '/', mission: '/mission' },
  { destination: SUBTRACTION, title: 'Retour sur Terre', map: '/terre', mission: '/terre/mission' },
]
