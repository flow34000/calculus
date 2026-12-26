import { EMPTY_PROGRESS, type Progress } from '../ports'

/** Doublures en mémoire : temps réglable en minutes, hasard fixe. */
export function fakeServices(initial: Progress = EMPTY_PROGRESS) {
  let progress = initial
  let now = 0
  return {
    repository: {
      load: () => progress,
      save: (next: Progress) => {
        progress = next
      },
      replace: (next: Progress) => {
        progress = next
      },
      reset: () => {
        progress = EMPTY_PROGRESS
      },
      hasUnreadableData: () => false,
    },
    clock: {
      now: () => now,
      today: () => '2026-12-26',
      set: (minutes: number) => {
        now = minutes * 60_000
      },
    },
    random: () => 0.5,
  }
}
