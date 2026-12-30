export type Duration = 5 | 10
export type Phase = 'see' | 'understand' | 'practise' | 'review'

type Plan = readonly (readonly [Phase, number])[]

/** Les minutes d'une séance de 10 minutes. La dernière sert à faire le point. */
const BEFORE_REVIEW = 9
const SEE = 2
const UNDERSTAND = 4

/** « S'exercer » reçoit le temps que les deux premières phases lui laissent. */
function planOf(hasSee: boolean, understandMinutes = UNDERSTAND): Plan {
  const see = hasSee ? SEE : 0
  const plan: Plan = [
    ['see', see],
    ['understand', understandMinutes],
    ['practise', BEFORE_REVIEW - see - understandMinutes],
  ]
  return hasSee ? plan : plan.filter(([phase]) => phase !== 'see')
}

/** Les étapes d'une mission, dans l'ordre, jusqu'à « faire le point ». */
export const phasesOf = (hasSee: boolean): readonly Phase[] => [
  ...planOf(hasSee).map(([phase]) => phase),
  'review',
]

/** `understandMinutes` : la durée de « comprendre » sur 10 minutes, quand le parcours la fixe. */
export function phaseAt(
  duration: Duration,
  elapsedMs: number,
  hasSee: boolean,
  understandMinutes?: number,
): Phase {
  let end = 0
  for (const [phase, minutes] of planOf(hasSee, understandMinutes)) {
    end += minutes * (duration / 10) * 60_000
    if (elapsedMs < end) return phase
  }
  return 'review'
}
