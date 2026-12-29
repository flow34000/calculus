import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import type { StarState } from '../../domain/mastery/CalculationRecord'
import StarMap from './StarMap.vue'

function map(stars: readonly StarState[], toEarth = false) {
  const wrapper = mount(StarMap, { props: { stars, toEarth } })
  return {
    html: wrapper.html(),
    positions: wrapper.findAll('[data-star]').map((s) => [s.attributes('x'), s.attributes('y')]),
    summary: wrapper.attributes('aria-label'),
  }
}

describe.each([false, true])('carte d’un petit parcours (vers la Terre : %s)', (toEarth) => {
  it('place une étoile seule au milieu', () => {
    const { html, positions } = map(['new'], toEarth)

    // Coin de l'étoile de 28 de côté, centrée en (181, 285).
    expect(positions).toEqual([['167', '271']])
    expect(html).not.toMatch(/NaN|Infinity/)
  })

  it('place deux étoiles aux extrémités d’une ligne à mi-hauteur', () => {
    const { html, positions } = map(['known', 'new'], toEarth)

    expect(positions).toEqual([
      ['32', '271'],
      ['302', '271'],
    ])
    expect(html).not.toMatch(/NaN|Infinity/)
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
