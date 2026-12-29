import { describe, expect, it } from 'vite-plus/test'
import type { Progress } from './ports'
import { parseProgress, readBackup, serializeProgress, writeBackup } from './progressFormat'

const records = {
  '9+2': { streak: 3, successDays: ['2026-12-25', '2026-12-26'], touched: true, lit: true },
  '13−5': { streak: 1, successDays: ['2026-12-26'], touched: true, lit: false },
}
const progress: Progress = {
  duration: 10,
  testedCourses: ['addition', 'missingPart'],
  lastCourse: 'missingPart',
  records,
}
/** La progression telle que la version 1 l'écrivait, avec un drapeau par test de départ. */
const version1 = { version: 1, duration: 10, tested: true, missingPartTested: true, records }

const read = (data: object) => parseProgress(JSON.stringify(data))

describe('progression écrite', () => {
  it('se relit en version 2', () => {
    const written = serializeProgress(progress)

    expect(JSON.parse(written)).toMatchObject({ version: 2 })
    expect(parseProgress(written)).toEqual(progress)
  })

  it('s’exporte en version 2', () => {
    const file = writeBackup(progress, '2026-12-29')

    expect(JSON.parse(file)).toMatchObject({ app: 'calculus', version: 2 })
    expect(readBackup(file)).toEqual({ progress, exportedOn: '2026-12-29' })
  })

  it('convertit une sauvegarde en version 1, sans toucher aux clés ni aux étoiles', () => {
    expect(read(version1)).toEqual({
      duration: 10,
      testedCourses: ['addition', 'missingPart'],
      records,
    })
  })

  it('convertit un fichier exporté en version 1', () => {
    const file = { app: 'calculus', exportedOn: '2026-12-20', ...version1, subtractionTested: true }

    expect(readBackup(JSON.stringify(file))?.progress).toEqual({
      duration: 10,
      testedCourses: ['addition', 'subtraction', 'missingPart'],
      records,
    })
  })

  it('tient pour non passés les tests qu’une version 1 ancienne ne mentionne pas', () => {
    expect(read({ version: 1, duration: 5, records: {} })?.testedCourses).toEqual([])
  })

  it('garde le test d’un parcours inconnu, mais ne propose pas de le reprendre', () => {
    const data = { version: 2, duration: 5, testedCourses: ['tables'], lastCourse: 'tables' }
    const restored = read({ ...data, records: {} })

    expect(restored?.testedCourses).toEqual(['tables'])
    expect(restored?.lastCourse).toBeUndefined()
  })

  it.each([
    { testedCourses: undefined },
    { testedCourses: 'addition' },
    { testedCourses: [true] },
    { lastCourse: 3 },
    { version: 3 },
  ])('refuse une version 2 mal formée : %j', (flaw) => {
    expect(read({ version: 2, ...progress, ...flaw })).toBeUndefined()
  })
})
