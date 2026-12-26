import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { createMemoryHistory } from 'vue-router'
import { fakeServices } from '../../application/testing/fakeServices'
import App from '../App.vue'
import { createAppRouter } from '../router'
import { servicesKey } from '../services'

async function openApp(services = fakeServices(), path = '/') {
  const router = createAppRouter(createMemoryHistory())
  await router.push(path)
  return mount(App, { global: { plugins: [router], provide: { [servicesKey]: services } } })
}

async function press(app: VueWrapper, name: string) {
  const target = app
    .findAll('button, a')
    .find((e) => e.text() === name || e.attributes('aria-label') === name)
  if (!target) throw new Error(`Bouton introuvable : ${name}`)
  await target.trigger('click', { button: 0 })
  await flushPromises()
}

async function answer(app: VueWrapper, value: number) {
  for (const digit of String(value)) await press(app, digit)
  await press(app, 'Valider')
}

/** Les deux termes du calcul affiché. */
function shownTerms(app: VueWrapper): [number, number] {
  const match = /(\d) \+ (\d)/.exec(app.find('.equation').text())
  if (!match) throw new Error('Aucun calcul affiché')
  return [Number(match[1]), Number(match[2])]
}

describe('écrans', () => {
  it('la carte montre les étoiles déjà allumées', async () => {
    const lit = { streak: 3, successDays: ['a', 'b'], touched: true, lit: true }
    const app = await openApp(fakeServices({ duration: 5, records: { '9+2': lit } }))

    expect(app.text()).toContain('1 étoile allumée sur 36')
    expect(app.findAll('[data-star="known"]')).toHaveLength(1)
  })

  it('une mission complète : voir, comprendre, se tromper, revoir, réussir, terminer', async () => {
    const services = fakeServices()
    const app = await openApp(services)
    await press(app, 'Décoller')

    const filled = app.findAll('.hold svg').length
    await answer(app, 10 - filled)
    expect(app.text()).toContain('font 10')

    services.clock.set(1)
    await press(app, 'Continuer')
    expect(app.text()).toContain('Remplis la fusée')
    while (!app.text().includes('La fusée est pleine')) {
      await press(app, 'Mettre un jeton orange dans la fusée')
    }

    services.clock.set(3)
    await press(app, 'Continuer')
    const [left, right] = shownTerms(app)
    await answer(app, 1)
    await press(app, 'Montre-moi')
    expect(app.text()).toContain('Regarde la fusée')
    await press(app, 'Je le refais')
    await answer(app, left + right)
    expect(app.text()).toContain(`Oui, c’est ${left + right}`)

    await press(app, 'Suivant')
    const [a, b] = shownTerms(app)
    await answer(app, a + b)
    services.clock.set(5)
    await press(app, 'Suivant')

    expect(app.text()).toContain('Mission terminée')
    expect(app.text()).toContain('Ces calculs chauffent')
  })
})
