import type { Calculation } from '../../domain/calculation/Calculation'
import { cutRows } from '../../domain/calculation/cutRows'
import { halfOfTen } from '../../domain/calculation/halfOfTen'
import { strategyOf } from '../../domain/calculation/strategy'

/** Ce que le rectangle de jetons montre d'un calcul, avant et après la coupe. */
export interface RectangleLesson {
  /** Les rangées du calcul, sans compter celles dont on ne garde pas la moitié. */
  readonly rows: number
  readonly columns: number
  readonly product: number
  /** Ce qui suit « 7 × 8 = » : le produit, précédé de la somme des deux morceaux s'il y en a. */
  readonly result: string
  /** Les rangées dessinées, et le nombre de celles au-dessus de la coupe. */
  readonly drawnRows: number
  readonly cutAfter: number
  readonly beforeCut: string
  readonly afterCutTitle: string
  readonly afterCut: readonly string[]
  /** Ce que l'aide dit avant de donner le résultat. */
  readonly help: readonly string[]
}

/** La moitié de 10 rangées pour une multiplication par 5, deux morceaux pour les autres. */
export function rectangleLesson(calculation: Calculation): RectangleLesson {
  return strategyOf(calculation) === 'halfOfTen'
    ? halfLesson(calculation)
    : piecesLesson(calculation)
}

function halfLesson(calculation: Calculation): RectangleLesson {
  const { wholeRows, rows, columns, whole, product } = halfOfTen(calculation)
  const tenRows = `${wholeRows} rangées de ${columns}, c’est ${whole}.`
  const half = `${rows} × ${columns} est la moitié de ${whole}`
  return {
    rows,
    columns,
    product,
    result: `${product}`,
    drawnRows: wholeRows,
    cutAfter: rows,
    beforeCut: tenRows,
    afterCutTitle: 'Prends la moitié',
    afterCut: [`${half} : ${product}.`],
    help: [tenRows, `${half}.`],
  }
}

function piecesLesson(calculation: Calculation): RectangleLesson {
  const { rows, columns, top, bottom, topProduct, bottomProduct, product } = cutRows(calculation)
  const pieces = [
    `${rowsOf(top)} de ${columns}, c’est ${topProduct}.`,
    `${rowsOf(bottom)} de ${columns}, c’est ${bottomProduct}.`,
  ]
  const result = `${topProduct} + ${bottomProduct} = ${product}`
  return {
    rows,
    columns,
    product,
    result,
    drawnRows: rows,
    cutAfter: top,
    beforeCut: `${rowsOf(rows)} de ${columns} jetons : on en coupe ${top}.`,
    afterCutTitle: 'Ajoute les morceaux',
    afterCut: [...pieces, `${rows} × ${columns} = ${result}`],
    help: pieces,
  }
}

export function rowsOf(count: number): string {
  return count > 1 ? `${count} rangées` : `${count} rangée`
}
