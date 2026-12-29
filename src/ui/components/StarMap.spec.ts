import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import type { WorldId } from '../../domain/course/catalogue'
import type { StarState } from '../../domain/mastery/CalculationRecord'
import StarMap from './StarMap.vue'

function map(stars: readonly StarState[], world: WorldId = 'moon') {
  const wrapper = mount(StarMap, { props: { stars, world } })
  return {
    html: wrapper.html(),
    positions: wrapper.findAll('[data-star]').map((s) => [s.attributes('x'), s.attributes('y')]),
    route: wrapper.find('.route').attributes('d'),
    summary: wrapper.attributes('aria-label'),
  }
}

describe.each<WorldId>(['moon', 'earth'])('carte d’un petit parcours (monde : %s)', (world) => {
  it('place une étoile seule au milieu', () => {
    const { html, positions } = map(['new'], world)

    // Coin de l'étoile de 28 de côté, centrée en (181, 285).
    expect(positions).toEqual([['167', '271']])
    expect(html).not.toMatch(/NaN|Infinity/)
  })

  it('place deux étoiles aux extrémités d’une ligne à mi-hauteur', () => {
    const { html, positions } = map(['known', 'new'], world)

    expect(positions).toEqual([
      ['32', '271'],
      ['302', '271'],
    ])
    expect(html).not.toMatch(/NaN|Infinity/)
  })
})

describe('route vers la Terre', () => {
  // La dernière ligne de la grille finit à droite à 3 étoiles, au milieu à 5, à gauche à 7 et 36.
  it.each([1, 2, 3, 5, 7, 36])('atteint la Terre avec %i étoiles', (count) => {
    const { route } = map(Array<StarState>(count).fill('new'), 'earth')

    expect(route).toMatch(/ 46 446$/)
  })
})

describe('route vers la Lune', () => {
  // Sur une seule ligne, la route arrive sous la Lune ; sinon, par sa gauche.
  it.each([
    [1, '181 96'],
    [2, '181 96'],
    [3, '141 56'],
    [36, '141 56'],
  ])('atteint la Lune avec %i étoiles', (count, end) => {
    const { route } = map(Array<StarState>(count).fill('new'), 'moon')

    expect(route?.endsWith(` ${end}`)).toBe(true)
  })
})

describe('résumé de la carte', () => {
  it('accorde au singulier', () => {
    expect(map(['known', 'warm', 'new']).summary).toBe(
      'Carte : 1 étoile allumée, 1 qui chauffe, 1 à découvrir',
    )
  })

  it('accorde au pluriel', () => {
    expect(map(['known', 'known', 'warm', 'warm']).summary).toBe(
      'Carte : 2 étoiles allumées, 2 qui chauffent, 0 à découvrir',
    )
  })
})
