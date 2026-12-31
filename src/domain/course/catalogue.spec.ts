import { describe, expect, it } from 'vite-plus/test'
import { calculationId, written } from '../calculation/Calculation'
import { cutRows } from '../calculation/cutRows'
import { downToTen } from '../calculation/downToTen'
import { halfOfTen } from '../calculation/halfOfTen'
import { makeTen } from '../calculation/makeTen'
import { missingPart } from '../calculation/missingPart'
import { overshoot } from '../calculation/overshoot'
import { slideDigits } from '../calculation/slideDigits'
import {
  COURSES,
  TIMES_FIVE,
  TIMES_SIX_TO_NINE,
  TIMES_TEN_HUNDRED,
  TIMES_THREE_FOUR,
} from './catalogue'
import { calculationFor, starId, starName } from './Star'

/** Ce qui découpe les calculs de chaque stratégie, et refuse ceux qu'elle ne sait pas traiter. */
const DECOMPOSE = { makeTen, downToTen, missingPart, halfOfTen, cutRows, slideDigits, overshoot }

describe('catalogue des parcours', () => {
  it.each(COURSES)('$id : sa stratégie vaut pour chacun de ses calculs', (course) => {
    expect(course.stars.length).toBeGreaterThan(0)
    for (const star of course.stars) {
      const calculation = calculationFor(star, () => 0.5)
      expect(() => DECOMPOSE[course.strategy](calculation)).not.toThrow()
    }
  })

  it('range chaque parcours dans son monde, sous son titre', () => {
    expect(COURSES.map(({ world, title }) => [world, title])).toEqual([
      ['moon', 'Compléter à 10'],
      ['moon', 'Ajouter 9, 19, 29…'],
      ['earth', 'Redescendre à 10'],
      ['earth', 'Trouver ce qui manque'],
      ['earth', 'Retirer 9, 19, 29…'],
      ['mars', 'Le 5'],
      ['mars', '3 et 4'],
      ['mars', '6 à 9'],
      ['mars', '× 10 et × 100'],
    ])
  })

  it('« Le 5 » a les 7 calculs avec 5 des tables de 3 à 9, dans l’ordre croissant', () => {
    expect(TIMES_FIVE.stars.map(written)).toEqual([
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

  it('« 3 et 4 » a les 11 calculs avec 3 ou 4 qui ne sont pas dans « Le 5 », mélangés', () => {
    const calculations = TIMES_THREE_FOUR.stars.map(calculationId)

    expect(calculations.toSorted()).toEqual(
      ['3×3', '3×4', '3×6', '3×7', '3×8', '3×9', '4×4', '4×6', '4×7', '4×8', '4×9'].toSorted(),
    )
    expect(calculations).not.toEqual(calculations.toSorted())
  })

  it('« 6 à 9 » a les 10 calculs qui restent, mélangés', () => {
    const calculations = TIMES_SIX_TO_NINE.stars.map(calculationId)

    expect(calculations.toSorted()).toEqual(
      ['6×6', '6×7', '6×8', '6×9', '7×7', '7×8', '7×9', '8×8', '8×9', '9×9'].toSorted(),
    )
    expect(calculations).not.toEqual(calculations.toSorted())
  })

  it('les parcours des tables couvrent leurs 28 étoiles, de 3 à 9, une seule fois', () => {
    const stars = [TIMES_FIVE, TIMES_THREE_FOUR, TIMES_SIX_TO_NINE].flatMap((course) =>
      course.stars.map(starId),
    )

    expect(stars).toHaveLength(28)
    expect(new Set(stars).size).toBe(28)
  })

  it('« 3 et 4 » et « 6 à 9 » jouent la même mission que « Le 5 »', () => {
    const mission = { strategy: 'cutRows', hasSee: false, fluentWithinMs: 8_000 }

    expect(TIMES_THREE_FOUR).toMatchObject({ ...mission, revisits: [] })
    expect(TIMES_SIX_TO_NINE).toMatchObject({
      ...mission,
      revisits: ['timesFive', 'timesThreeFour'],
    })
  })

  it('« × 10 et × 100 » a une étoile par palier, sans « voir » ni calcul repris', () => {
    expect(TIMES_TEN_HUNDRED.stars.map(starName)).toEqual([
      'Deux chiffres × 10',
      'Trois chiffres × 10',
      'Un chiffre × 100',
      'Deux chiffres × 100',
    ])
    expect(TIMES_TEN_HUNDRED).toMatchObject({
      strategy: 'slideDigits',
      hasSee: false,
      understandMinutes: 2,
      fluentWithinMs: 10_000,
      revisits: [],
    })
  })
})
