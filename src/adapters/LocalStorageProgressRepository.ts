import { EMPTY_PROGRESS, type Progress, type ProgressRepository } from '../application/ports'

const KEY = 'calculus.progress'
const UNREADABLE_KEY = `${KEY}.unreadable`
const VERSION = 1

type KeyValueStore = Pick<Storage, 'getItem' | 'setItem'>

export class LocalStorageProgressRepository implements ProgressRepository {
  private readonly storage: KeyValueStore
  private progress: Progress | undefined
  private unreadable = false

  constructor(storage: KeyValueStore) {
    this.storage = storage
  }

  load(): Progress {
    this.progress ??= this.read()
    return this.progress
  }

  save(progress: Progress): void {
    this.progress = progress
    this.write(KEY, JSON.stringify({ version: VERSION, ...progress }))
  }

  hasUnreadableData(): boolean {
    this.load()
    return this.unreadable
  }

  private read(): Progress {
    const raw = this.storage.getItem(KEY)
    if (raw === null) return EMPTY_PROGRESS
    const progress = parse(raw)
    if (progress) return progress
    this.unreadable = true
    this.write(UNREADABLE_KEY, raw)
    return EMPTY_PROGRESS
  }

  private write(key: string, value: string): void {
    try {
      this.storage.setItem(key, value)
    } catch (error) {
      console.warn('Sauvegarde impossible', error)
    }
  }
}

function parse(raw: string): Progress | undefined {
  let data: unknown
  try {
    data = JSON.parse(raw)
  } catch {
    return undefined
  }
  if (!isObject(data) || data['version'] !== VERSION) return undefined
  // Chaque test de départ est absent des sauvegardes qui le précèdent.
  const { duration, records, tested = false, subtractionTested = false } = data
  if (typeof tested !== 'boolean' || typeof subtractionTested !== 'boolean') return undefined
  if (duration !== 5 && duration !== 10) return undefined
  if (!isObject(records) || !Object.values(records).every(isRecord)) return undefined
  return { duration, tested, subtractionTested, records: records as Progress['records'] }
}

function isRecord(value: unknown): boolean {
  return (
    isObject(value) &&
    Number.isInteger(value['streak']) &&
    Array.isArray(value['successDays']) &&
    value['successDays'].every((day) => typeof day === 'string') &&
    typeof value['touched'] === 'boolean' &&
    typeof value['lit'] === 'boolean'
  )
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
