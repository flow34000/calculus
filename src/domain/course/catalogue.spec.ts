import { describe, expect, it } from 'vite-plus/test'
import { downToTen } from '../calculation/downToTen'
import { makeTen } from '../calculation/makeTen'
import { missingPart } from '../calculation/missingPart'
import { COURSES } from './catalogue'

/** Ce qui découpe les calculs de chaque stratégie, et refuse ceux qu'elle ne sait pas traiter. */
const DECOMPOSE = { makeTen, downToTen, missingPart }

describe('catalogue des parcours', () => {
  it.each(COURSES)('$id : sa stratégie vaut pour chacun de ses calculs', (course) => {
    expect(course.calculations.length).toBeGreaterThan(0)
    for (const calculation of course.calculations) {
      expect(() => DECOMPOSE[course.strategy](calculation)).not.toThrow()
    }
  })

  it('range chaque parcours dans son monde, sous son titre', () => {
    expect(COURSES.map(({ world, title }) => [world, title])).toEqual([
      ['moon', 'Compléter à 10'],
      ['earth', 'Redescendre à 10'],
      ['earth', 'Trouver ce qui manque'],
    ])
  })
})
