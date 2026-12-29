export type Operator = 'add' | 'subtract' | 'multiply'

/** Un calcul sur des entiers naturels, dont le résultat reste un entier naturel. */
export interface Calculation {
  readonly left: number
  readonly operator: Operator
  readonly right: number
}

/** Un calcul à trou : `known` et le nombre caché `hidden` donnent `total`. */
export interface Gap {
  readonly known: number
  readonly hidden: number
  readonly total: number
}

/** Tout ce qui distingue une opération d'une autre. */
interface Operation {
  readonly sign: '+' | '−' | '×'
  /** Le symbole de la clé d'enregistrement : le changer ferait perdre la progression. */
  readonly keySymbol: string
  readonly resultOf: (left: number, right: number) => number
  /** Les deux nombres qui relient des calculs voisins. */
  readonly pairOf: (left: number, right: number) => readonly [number, number]
  /** Ce qui les sépare dans la clé de paire : deux familles de calculs ne se confondent pas. */
  readonly pairSymbol: string
  /** Absent quand le calcul à trou n'a pas de sens. */
  readonly gapOf?: (left: number, right: number) => Gap
}

const OPERATIONS: Record<Operator, Operation> = {
  add: {
    sign: '+',
    keySymbol: '+',
    resultOf: (left, right) => left + right,
    pairOf: (left, right) => [left, right],
    pairSymbol: '&',
    gapOf: (left, right) => ({ known: left, hidden: right, total: left + right }),
  },
  subtract: {
    sign: '−',
    keySymbol: '−',
    resultOf: (left, right) => left - right,
    pairOf: (left, right) => [left - right, right],
    pairSymbol: '&',
    gapOf: (left, right) => ({ known: right, hidden: left - right, total: left }),
  },
  // À trou, une multiplication serait une division déguisée.
  multiply: {
    sign: '×',
    keySymbol: '×',
    resultOf: (left, right) => left * right,
    pairOf: (left, right) => [left, right],
    pairSymbol: '×',
  },
}

export function addition(left: number, right: number): Calculation {
  return calculationOf(left, 'add', right)
}

export function subtraction(left: number, right: number): Calculation {
  const calculation = calculationOf(left, 'subtract', right)
  if (right > left) {
    throw new RangeError(`${left} − ${right} donnerait un résultat négatif`)
  }
  return calculation
}

export function multiplication(left: number, right: number): Calculation {
  return calculationOf(left, 'multiply', right)
}

export function resultOf({ left, operator, right }: Calculation): number {
  return OPERATIONS[operator].resultOf(left, right)
}

export function signOf({ operator }: Calculation): Operation['sign'] {
  return OPERATIONS[operator].sign
}

/** Le calcul tel qu'on l'écrit, sans son résultat : « 13 − 5 ». */
export function written(calculation: Calculation): string {
  return `${calculation.left} ${signOf(calculation)} ${calculation.right}`
}

/** La clé sous laquelle la progression d'un calcul est enregistrée. */
export function calculationId({ left, operator, right }: Calculation): string {
  return `${left}${OPERATIONS[operator].keySymbol}${right}`
}

/** La même pour 9 + 2, 2 + 9, 11 − 2 et 11 − 9, comme pour 7 × 8 et 8 × 7. */
export function pairKey({ left, operator, right }: Calculation): string {
  const { pairOf, pairSymbol } = OPERATIONS[operator]
  const [first, second] = pairOf(left, right)
  return `${Math.max(first, second)}${pairSymbol}${Math.min(first, second)}`
}

/**
 * Le même calcul à trou : 8 + ? = 13 cache le second terme, 9 + ? = 12 cache la différence de
 * 12 − 9.
 */
export function gapOf({ left, operator, right }: Calculation): Gap {
  const gap = OPERATIONS[operator].gapOf
  if (!gap) throw new RangeError(`Pas de calcul à trou pour « ${OPERATIONS[operator].sign} »`)
  return gap(left, right)
}

function calculationOf(left: number, operator: Operator, right: number): Calculation {
  assertNatural(left)
  assertNatural(right)
  return { left, operator, right }
}

function assertNatural(value: number): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new RangeError(`${value} n’est pas un entier naturel`)
  }
}
