export type Duration = 5 | 10
export type Phase = 'see' | 'understand' | 'practise' | 'review'

/** Minutes de chaque phase pour une séance de 10 minutes. */
const TEN_MINUTE_PLAN: readonly (readonly [Phase, number])[] = [
  ['see', 2],
  ['understand', 4],
  ['practise', 3],
]

export function phaseAt(duration: Duration, elapsedMs: number): Phase {
  let end = 0
  for (const [phase, minutes] of TEN_MINUTE_PLAN) {
    end += minutes * (duration / 10) * 60_000
    if (elapsedMs < end) return phase
  }
  return 'review'
}
