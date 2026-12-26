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
  // Les touches du pavé, à ne pas confondre avec les nombres de la chasse aux dizaines.
  for (const digit of String(value)) {
    await app
      .findAll('.key')
      .find((key) => key.text() === digit)!
      .trigger('click')
  }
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
    const app = await openApp(fakeServices({ duration: 5, tested: true, records: { '9+2': lit } }))

    expect(app.text()).toContain('1 étoile allumée sur 36')
    expect(app.findAll('[data-star="known"]')).toHaveLength(1)
  })

  it('la première fois, un test de départ de 10 questions', async () => {
    const app = await openApp()
    await press(app, 'Décoller')

    for (let question = 1; question <= 10; question++) {
      expect(app.text()).toContain(`Question ${question} sur 10`)
      await press(app, 'Je ne sais pas encore')
    }

    expect(app.text()).toContain('Chasse aux dizaines')
  })

  it('une mission complète : chercher, comprendre, se tromper, revoir, réussir, terminer', async () => {
    const services = fakeServices({ duration: 5, tested: true, records: {} })
    const app = await openApp(services)
    await press(app, 'Décoller')

    const numbers = app.findAll('.number').map((n) => Number(n.text()))
    const [first, second] = [0, 1, 2]
      .flatMap((i) => [0, 1, 2].map((j) => [i, j] as const))
      .find(([i, j]) => i < j && numbers[i]! + numbers[j]! === 10)!
    await app.findAll('.number')[first]!.trigger('click')
    await app.findAll('.number')[second]!.trigger('click')
    await answer(app, numbers[0]! + numbers[1]! + numbers[2]!)
    expect(app.text()).toContain('Oui !')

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
    expect(app.text()).toContain('Quel est le nombre caché ?')
    const [, shown, total] = /(\d)\s*\+\s*\?\s*=\s*(\d+)/.exec(app.find('.equation').text())!
    await answer(app, Number(total) - Number(shown))
    services.clock.set(5)
    await press(app, 'Suivant')

    expect(app.text()).toContain('Mission terminée')
    expect(app.text()).toContain('Ces calculs chauffent')
  })
})
