/** Un des nombres, hors ceux à éviter. `random` renvoie un nombre dans [0, 1[. */
export function drawNumber(
  numbers: readonly number[],
  random: () => number,
  avoid: readonly number[] = [],
): number {
  const allowed = numbers.filter((number) => !avoid.includes(number))
  return allowed[Math.floor(random() * allowed.length)]!
}

/** Les entiers de `min` à `max`. */
export function between(min: number, max: number): number[] {
  return Array.from({ length: max - min + 1 }, (_, i) => min + i)
}
