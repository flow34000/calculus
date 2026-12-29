export type Duration = 5 | 10
export type Phase = 'see' | 'understand' | 'practise' | 'review'

type Plan = readonly (readonly [Phase, number])[]

/** Minutes de chaque phase pour une séance de 10 minutes. Ce qui reste sert à faire le point. */
const WITH_SEE: Plan = [
  ['see', 2],
  ['understand', 4],
  ['practise', 3],
]
/** Sans « voir », son temps va à « s'exercer ». */
const WITHOUT_SEE: Plan = [
  ['understand', 4],
  ['practise', 5],
]

const planOf = (hasSee: boolean): Plan => (hasSee ? WITH_SEE : WITHOUT_SEE)

/** Les étapes d'une mission, dans l'ordre, jusqu'à « faire le point ». */
export const phasesOf = (hasSee: boolean): readonly Phase[] => [
  ...planOf(hasSee).map(([phase]) => phase),
  'review',
]

export function phaseAt(duration: Duration, elapsedMs: number, hasSee: boolean): Phase {
  let end = 0
  for (const [phase, minutes] of planOf(hasSee)) {
    end += minutes * (duration / 10) * 60_000
    if (elapsedMs < end) return phase
  }
  return 'review'
}
