import { starId, type Star } from '../course/Star'
import type { Records } from '../session/pickStar'

/** Le nombre d'étoiles allumées parmi celles-ci. */
export function countLit(stars: readonly Star[], records: Records): number {
  return stars.filter((star) => records[starId(star)]?.lit).length
}
