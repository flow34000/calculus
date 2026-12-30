import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { createMemoryHistory } from 'vue-router'
import { EMPTY_PROGRESS } from '../../application/ports'
import { fakeServices } from '../../application/testing/fakeServices'
import { addition } from '../../domain/calculation/Calculation'
import { TIMES_FIVE, type Course } from '../../domain/course/catalogue'
import { THREE_DIGITS, TWO_DIGITS } from '../../domain/course/testing/tiers'
import MissionDone from '../components/MissionDone.vue'
import { PLACES, WORLD_PLACES } from '../places'
import { createAppRouter } from '../router'
import { servicesKey } from '../services'
import CourseScreen from './CourseScreen.vue'
import WorldScreen from './WorldScreen.vue'

const lit = { streak: 3, successDays: ['a', 'b'], touched: true, lit: true }
const course: Course = { ...TIMES_FIVE, stars: [TWO_DIGITS, THREE_DIGITS] }
const place = { ...PLACES.find((p) => p.course.id === course.id)!, course }

/** Avec le palier à deux chiffres déjà allumé. */
async function plugins() {
  const router = createAppRouter(createMemoryHistory())
  await router.push('/')
  const services = fakeServices({ ...EMPTY_PROGRESS, records: { [TWO_DIGITS.id]: lit } })
  return { plugins: [router], provide: { [servicesKey]: services } }
}

describe('étoiles de paliers à l’écran', () => {
  it('la carte d’un parcours a une étoile par palier', async () => {
    const screen = mount(CourseScreen, { props: { place }, global: await plugins() })

    expect(screen.text()).toContain('1 étoile allumée sur 2')
    expect(screen.findAll('[data-star]').map((s) => s.attributes('data-star'))).toEqual([
      'known',
      'new',
    ])
  })

  it('un monde compte les étoiles de paliers', async () => {
    const world = { ...WORLD_PLACES.find((w) => w.id === 'mars')!, places: [place] }

    const screen = mount(WorldScreen, { props: { world }, global: await plugins() })

    expect(screen.text()).toContain('1 étoile allumée sur 2')
  })

  it('la fin de mission affiche un palier par son nom, et un calcul avec son résultat', async () => {
    const done = mount(MissionDone, {
      props: { lit: [TWO_DIGITS, addition(8, 5)], warm: [THREE_DIGITS], map: '/' },
      global: await plugins(),
    })

    expect(done.findAll('li').map((li) => li.text())).toEqual([
      'Deux chiffres × 10',
      '8 + 5 = 13',
      'Trois chiffres × 10',
    ])
  })

  it.each([
    { allumées: [], titre: 'Ça chauffe' },
    { allumées: [TWO_DIGITS], titre: 'Et ça chauffe' },
  ])('ne parle pas de « calculs » au-dessus des paliers : « $titre »', async (cas) => {
    const done = mount(MissionDone, {
      props: { lit: cas.allumées, warm: [THREE_DIGITS], map: '/' },
      global: await plugins(),
    })

    expect(done.find('h2').text()).toBe(cas.titre)
  })
})
