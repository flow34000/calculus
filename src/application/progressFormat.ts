import type { Progress } from './ports'

/** La forme écrite de la progression : sauvegarde locale et fichier exporté. */
const VERSION = 1
/** Distingue un fichier exporté par l'application de tout autre JSON. */
const APP = 'calculus'

export interface Backup {
  readonly progress: Progress
  /** Date locale de l'export, au format AAAA-MM-JJ. */
  readonly exportedOn: string | undefined
}

export function serializeProgress(progress: Progress): string {
  return JSON.stringify({ version: VERSION, ...progress })
}

export function parseProgress(text: string): Progress | undefined {
  return progressFrom(parseJson(text))
}

export function writeBackup(progress: Progress, day: string): string {
  return JSON.stringify({ app: APP, version: VERSION, exportedOn: day, ...progress }, null, 2)
}

export function readBackup(text: string): Backup | undefined {
  const data = parseJson(text)
  if (!isObject(data) || data['app'] !== APP) return undefined
  const progress = progressFrom(data)
  if (!progress) return undefined
  const day = data['exportedOn']
  const dated = typeof day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(day)
  return { progress, exportedOn: dated ? day : undefined }
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

function progressFrom(data: unknown): Progress | undefined {
  if (!isObject(data) || data['version'] !== VERSION) return undefined
  // Chaque test de départ est absent des sauvegardes qui le précèdent.
  const { duration, records } = data
  const { tested = false, subtractionTested = false, missingPartTested = false } = data
  if (typeof tested !== 'boolean' || typeof subtractionTested !== 'boolean') return undefined
  if (typeof missingPartTested !== 'boolean') return undefined
  if (duration !== 5 && duration !== 10) return undefined
  if (!isObject(records) || !Object.values(records).every(isRecord)) return undefined
  const flags = { tested, subtractionTested, missingPartTested }
  return { duration, ...flags, records: records as Progress['records'] }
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
