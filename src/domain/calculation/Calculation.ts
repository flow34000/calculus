export type Operator = 'add' | 'subtract' | 'multiply'

/** Un calcul sur des entiers naturels, dont le résultat reste un entier naturel. */
export interface Calculation {
  readonly left: number
  readonly operator: Operator
  readonly right: number
}

/** Un calcul à trou : `known` `sign` le nombre caché `hidden` = `total`. */
export interface Gap {
  readonly known: number
  readonly sign: '+' | '×'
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
  /** Vrai quand les deux sens d'un calcul partagent une étoile (ADR 0004). */
  readonly sharesStar: boolean
  readonly gapOf: (left: number, right: number) => Gap
}

const OPERATIONS: Record<Operator, Operation> = {
  add: {
    sign: '+',
    keySymbol: '+',
    resultOf: (left, right) => left + right,
    pairOf: (left, right) => [left, right],
    pairSymbol: '&',
    sharesStar: false,
    gapOf: (left, right) => ({ known: left, sign: '+', hidden: right, total: left + right }),
  },
  subtract: {
    sign: '−',
    keySymbol: '−',
    resultOf: (left, right) => left - right,
    pairOf: (left, right) => [left - right, right],
    pairSymbol: '&',
    sharesStar: false,
    gapOf: (left, right) => ({ known: right, sign: '+', hidden: left - right, total: left }),
  },
  multiply: {
    sign: '×',
    keySymbol: '×',
    resultOf: (left, right) => left * right,
    pairOf: (left, right) => [left, right],
    pairSymbol: '×',
    sharesStar: true,
    gapOf: (left, right) => ({ known: left, sign: '×', hidden: right, total: left * right }),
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

/** Un nombre tel qu'on l'écrit, avec l'espace des milliers : « 9 990 ». */
export function writtenNumber(value: number | string): string {
  return String(value).replace(/\B(?=(\d{3})+$)/g, '\u00a0')
}

/** Le calcul tel qu'on l'écrit, sans son résultat : « 13 − 5 ». */
export function written(calculation: Calculation): string {
  const { left, right } = calculation
  return `${writtenNumber(left)} ${signOf(calculation)} ${writtenNumber(right)}`
}

/**
 * La clé sous laquelle la progression d'un calcul est enregistrée : la même pour 5 × 8 et 8 × 5,
 * qui partagent une étoile.
 */
export function calculationId({ left, operator, right }: Calculation): string {
  const { keySymbol, sharesStar } = OPERATIONS[operator]
  const [first, second] =
    sharesStar && left > right ? ([right, left] as const) : ([left, right] as const)
  return `${first}${keySymbol}${second}`
}

/**
 * Le calcul dans le sens où le poser : tiré au sort quand les deux sens partagent une étoile.
 * `random` renvoie un nombre dans [0, 1[.
 */
export function inEitherOrder(calculation: Calculation, random: () => number): Calculation {
  if (!OPERATIONS[calculation.operator].sharesStar || random() >= 0.5) return calculation
  return swapped(calculation)
}

/** Les deux nombres échangés : 5 × 8 devient 8 × 5. */
export function swapped({ left, operator, right }: Calculation): Calculation {
  return calculationOf(right, operator, left)
}

/** La même pour 9 + 2, 2 + 9, 11 − 2 et 11 − 9, comme pour 7 × 8 et 8 × 7. */
export function pairKey({ left, operator, right }: Calculation): string {
  const { pairOf, pairSymbol } = OPERATIONS[operator]
  const [first, second] = pairOf(left, right)
  return `${Math.max(first, second)}${pairSymbol}${Math.min(first, second)}`
}

/**
 * Le même calcul à trou : 8 + ? = 13 cache le second terme, 5 × ? = 40 le second facteur, et
 * 9 + ? = 12 la différence de 12 − 9.
 */
export function gapOf({ left, operator, right }: Calculation): Gap {
  return OPERATIONS[operator].gapOf(left, right)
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
