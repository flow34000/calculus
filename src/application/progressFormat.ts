import { CATALOGUE, type CourseId } from '../domain/course/catalogue'
import type { Progress } from './ports'

/** La forme écrite de la progression : sauvegarde locale et fichier exporté. */
const VERSION = 2
/** Les drapeaux de la version 1, un par test de départ, et le parcours que chacun désigne. */
const VERSION_1_TESTS = {
  tested: 'addition',
  subtractionTested: 'subtraction',
  missingPartTested: 'missingPart',
} as const satisfies Record<string, CourseId>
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
  if (!isObject(data)) return undefined
  const { version } = data
  if (version !== 1 && version !== VERSION) return undefined
  const current = version === 1 ? fromVersion1(data) : data
  if (!current) return undefined
  const { duration, records, testedCourses, lastCourse } = current
  if (duration !== 5 && duration !== 10) return undefined
  if (!isObject(records) || !Object.values(records).every(isRecord)) return undefined
  if (!Array.isArray(testedCourses) || !testedCourses.every(isString)) return undefined
  if (lastCourse !== undefined && !isString(lastCourse)) return undefined
  return {
    duration,
    testedCourses,
    // Un parcours inconnu ne peut pas être repris : la progression reste lisible.
    ...(lastCourse !== undefined && isCourseId(lastCourse) && { lastCourse }),
    records: records as Progress['records'],
  }
}

/** La version 1 avec ses parcours testés en liste, ou rien si un drapeau est mal formé. */
function fromVersion1(data: Record<string, unknown>): Record<string, unknown> | undefined {
  const testedCourses: CourseId[] = []
  for (const [flag, course] of Object.entries(VERSION_1_TESTS)) {
    // Chaque drapeau est absent des sauvegardes qui le précèdent.
    const passed = data[flag] === undefined ? false : data[flag]
    if (typeof passed !== 'boolean') return undefined
    if (passed) testedCourses.push(course)
  }
  return { duration: data['duration'], records: data['records'], testedCourses }
}

function isCourseId(value: string): value is CourseId {
  return Object.hasOwn(CATALOGUE, value)
}

function isString(value: unknown): value is string {
  return typeof value === 'string'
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
