import { EMPTY_PROGRESS, type Progress, type ProgressRepository } from '../application/ports'
import { parseProgress, serializeProgress } from '../application/progressFormat'

const KEY = 'calculus.progress'
const UNREADABLE_KEY = `${KEY}.unreadable`

type KeyValueStore = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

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
    this.write(KEY, serializeProgress(progress))
  }

  replace(progress: Progress): void {
    this.save(progress)
    this.unreadable = false
  }

  reset(): void {
    this.progress = EMPTY_PROGRESS
    this.unreadable = false
    try {
      this.storage.removeItem(KEY)
      this.storage.removeItem(UNREADABLE_KEY)
    } catch (error) {
      console.warn('Effacement impossible', error)
    }
  }

  hasUnreadableData(): boolean {
    this.load()
    return this.unreadable
  }

  private read(): Progress {
    const raw = this.storage.getItem(KEY)
    if (raw === null) return EMPTY_PROGRESS
    const progress = parseProgress(raw)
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
