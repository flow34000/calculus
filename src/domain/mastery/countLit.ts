import { calculationId, type Calculation } from '../calculation/Calculation'
import type { Records } from '../session/pickCalculation'

/** Le nombre d'étoiles allumées parmi ces calculs. */
export function countLit(calculations: readonly Calculation[], records: Records): number {
  return calculations.filter((c) => records[calculationId(c)]?.lit).length
}
