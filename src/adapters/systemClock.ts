import type { Clock } from '../application/ports'

export const systemClock: Clock = {
  now: () => Date.now(),
  today: () => {
    const date = new Date()
    const pad = (value: number) => String(value).padStart(2, '0')
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
  },
}
