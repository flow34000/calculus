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

function assertNatural(value: number): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new RangeError(`${value} n’est pas un entier naturel`)
  }
}
