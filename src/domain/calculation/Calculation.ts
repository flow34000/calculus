export type Operator = 'add' | 'subtract'

/** Un calcul sur des entiers naturels, dont le résultat reste un entier naturel. */
export interface Calculation {
  readonly left: number
  readonly operator: Operator
  readonly right: number
}

export function addition(left: number, right: number): Calculation {
  assertNatural(left)
  assertNatural(right)
  return { left, operator: 'add', right }
}

export function subtraction(left: number, right: number): Calculation {
  assertNatural(left)
  assertNatural(right)
  if (right > left) {
    throw new RangeError(`${left} − ${right} donnerait un résultat négatif`)
  }
  return { left, operator: 'subtract', right }
}

export function resultOf({ left, operator, right }: Calculation): number {
  return operator === 'add' ? left + right : left - right
}

export function signOf({ operator }: Calculation): '+' | '−' {
  return operator === 'add' ? '+' : '−'
}

/** Le calcul tel qu'on l'écrit, sans son résultat : « 13 − 5 ». */
export function written(calculation: Calculation): string {
  return `${calculation.left} ${signOf(calculation)} ${calculation.right}`
}

/**
 * Le même calcul à trou : `known` et le nombre caché `hidden` donnent `total`.
 * 8 + ? = 13 cache le second terme, 9 + ? = 12 cache la différence de 12 − 9.
 */
export function gapOf(calculation: Calculation) {
  const { left, operator, right } = calculation
  return operator === 'add'
    ? { known: left, hidden: right, total: left + right }
    : { known: right, hidden: left - right, total: left }
}

function assertNatural(value: number): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new RangeError(`${value} n’est pas un entier naturel`)
  }
}
