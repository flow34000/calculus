import { resultOf, type Calculation } from './Calculation'
import { isByFive } from './halfOfTen'
import { isFromTables } from './tables'

/** 7 × 8 = 40 + 16 : on coupe les rangées en `top` + `bottom`. */
export interface CutRows {
  readonly rows: number
  readonly columns: number
  readonly top: number
  readonly bottom: number
  /** Les jetons de chaque morceau. */
  readonly topProduct: number
  readonly bottomProduct: number
  readonly product: number
}

/** 3 et 4 rangées se coupent après la deuxième (2 + 1, 2 + 2), les autres après la cinquième. */
const cutAfter = (rows: number) => (rows < 5 ? 2 : 5)

/**
 * Les rangées suivent le nombre qui désigne le parcours, et le plus petit s'il y en a deux, quel
 * que soit le sens posé (ADR 0004).
 */
export function cutRows(calculation: Calculation): CutRows {
  if (!isFromTables(calculation) || isByFive(calculation)) {
    throw new RangeError('La stratégie ne vaut que pour les tables de 3, 4 et de 6 à 9')
  }
  const { left, right } = calculation
  const rows = Math.min(left, right)
  const columns = Math.max(left, right)
  const top = cutAfter(rows)
  const bottom = rows - top
  return {
    rows,
    columns,
    top,
    bottom,
    topProduct: top * columns,
    bottomProduct: bottom * columns,
    product: resultOf(calculation),
  }
}
