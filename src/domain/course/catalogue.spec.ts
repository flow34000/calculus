import { describe, expect, it } from 'vite-plus/test'
import { written } from '../calculation/Calculation'
import { downToTen } from '../calculation/downToTen'
import { halfOfTen } from '../calculation/halfOfTen'
import { makeTen } from '../calculation/makeTen'
import { missingPart } from '../calculation/missingPart'
import { COURSES, TIMES_FIVE } from './catalogue'

/** Ce qui découpe les calculs de chaque stratégie, et refuse ceux qu'elle ne sait pas traiter. */
const DECOMPOSE = { makeTen, downToTen, missingPart, halfOfTen }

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
      ['mars', 'Le 5'],
    ])
  })

  it('« Le 5 » a les 7 calculs avec 5 des tables de 3 à 9, dans l’ordre croissant', () => {
    expect(TIMES_FIVE.calculations.map(written)).toEqual([
      '5 × 3',
      '5 × 4',
      '5 × 5',
      '5 × 6',
      '5 × 7',
      '5 × 8',
      '5 × 9',
    ])
  })

  it('« Le 5 » saute « voir » et attend une réponse en 8 secondes', () => {
    expect(TIMES_FIVE).toMatchObject({ hasSee: false, fluentWithinMs: 8_000, revisits: [] })
  })
})
