import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { createMemoryHistory } from 'vue-router'
import { EMPTY_PROGRESS } from '../../application/ports'
import { fakeServices } from '../../application/testing/fakeServices'
import { calculationId } from '../../domain/calculation/crossingTen'
import { SUBTRACTION } from '../../domain/destination/Destination'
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

/** Joue la chasse aux dizaines. */
async function findPair(app: VueWrapper) {
  const numbers = app.findAll('.number').map((n) => Number(n.text()))
  const [first, second] = [0, 1, 2]
    .flatMap((i) => [0, 1, 2].map((j) => [i, j] as const))
    .find(([i, j]) => i < j && numbers[i]! + numbers[j]! === 10)!
  await app.findAll('.number')[first]!.trigger('click')
  await app.findAll('.number')[second]!.trigger('click')
  await answer(app, numbers[0]! + numbers[1]! + numbers[2]!)
}

function shownSubtraction(app: VueWrapper): [number, number] {
  const match = /(\d+) − (\d)/.exec(app.find('.equation').text())
  if (!match) throw new Error('Aucune soustraction affichée')
  return [Number(match[1]), Number(match[2])]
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
    const app = await openApp(
      fakeServices({ ...EMPTY_PROGRESS, tested: true, records: { '9+2': lit } }),
    )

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
    const services = fakeServices({ ...EMPTY_PROGRESS, tested: true })
    const app = await openApp(services)
    await press(app, 'Décoller')

    await findPair(app)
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

describe('test de départ de la soustraction', () => {
  it('10 soustractions à la première mission « Retour sur Terre », puis la mission', async () => {
    const services = fakeServices({ ...EMPTY_PROGRESS, tested: true })
    const app = await openApp(services)
    await press(app, 'Retour sur Terre')
    await press(app, 'Décoller')
    expect(shownSubtraction(app)).toEqual([11, 2])

    for (let question = 1; question <= 10; question++) {
      expect(app.text()).toContain(`Question ${question} sur 10`)
      await press(app, 'Je ne sais pas encore')
    }

    expect(app.text()).toContain('Chasse aux dizaines')
  })
})

/** Le calcul tel qu'il se réécrit pendant qu'on retire les jetons. */
const rewriting = (app: VueWrapper) => app.find('.card .result').text()

const current = (app: VueWrapper) => app.find('[aria-current="page"]').text()

describe('« Retour sur Terre »', () => {
  const lit = { streak: 3, successDays: ['a', 'b'], touched: true, lit: true }
  const stars = (app: VueWrapper) => app.findAll('[data-star]')

  it('l’application s’ouvre sur la Lune, et un onglet montre la carte du retour', async () => {
    const records = { '11−2': lit, '11−9': lit, '18−9': lit }
    const app = await openApp(fakeServices({ ...EMPTY_PROGRESS, tested: true, records }))
    expect(current(app)).toBe('Cap sur la Lune')
    expect(app.text()).toContain('0 étoile allumée sur 36')

    await press(app, 'Retour sur Terre')

    expect(current(app)).toBe('Retour sur Terre')
    expect(app.text()).toContain('3 étoiles allumées sur 36')
    const known = stars(app).flatMap((star, i) =>
      star.attributes('data-star') === 'known' ? [i] : [],
    )
    // Le petit terme retiré d’abord (20 étoiles), puis le grand.
    expect(known).toEqual([0, 19, 20])
  })

  it('le trajet va de la Terre vers la Lune à l’aller, et en sens inverse au retour', async () => {
    const app = await openApp(fakeServices())
    const rise = () =>
      Number(stars(app).at(-1)!.attributes('y')) - Number(stars(app)[0]!.attributes('y'))
    expect(rise()).toBeLessThan(0)

    await press(app, 'Retour sur Terre')

    expect(rise()).toBeGreaterThan(0)
  })

  it('une mission : retirer les jetons, se tromper, revoir, réussir, retrouver la carte', async () => {
    const services = fakeServices({ ...EMPTY_PROGRESS, subtractionTested: true })
    const app = await openApp(services)
    await press(app, 'Retour sur Terre')
    await press(app, 'Décoller')
    expect(app.text()).toContain('Chasse aux dizaines')

    services.clock.set(1)
    await findPair(app)
    await press(app, 'Continuer')
    // Avec ce hasard fixe : 14 − 5, soit 4 jetons dehors puis 1 dans la fusée.
    expect(app.text()).toContain('14 − 5')
    expect(rewriting(app)).toBe('14 − 5 = ?')
    expect(app.text()).toContain('Encore 5 jetons à retirer')
    expect(app.findAll('button[aria-label="Retirer un jeton de la fusée"]')).toHaveLength(0)

    for (const expected of ['13 − 4', '12 − 3', '11 − 2', '10 − 1']) {
      await press(app, 'Retirer un jeton dehors')
      expect(rewriting(app)).toBe(`14 − 5 = ${expected}`)
    }
    expect(app.text()).toContain('Encore 1 jeton à retirer')
    await press(app, 'Retirer un jeton de la fusée')
    expect(rewriting(app)).toBe('14 − 5 = 10 − 1 = 9')
    expect(app.findAll('button[aria-label="Retirer un jeton de la fusée"]')).toHaveLength(0)

    services.clock.set(3)
    await press(app, 'Continuer')
    const [left, right] = shownSubtraction(app)
    await answer(app, 1)
    await press(app, 'Montre-moi')
    expect(app.text()).toContain('Regarde la fusée')
    await press(app, 'Je le refais')
    await answer(app, left - right)
    expect(app.text()).toContain(`Oui, c’est ${left - right}`)

    await press(app, 'Suivant')
    const [nextLeft, nextRight] = shownSubtraction(app)
    await answer(app, nextLeft - nextRight)
    services.clock.set(5)
    await press(app, 'Suivant')
    expect(app.text()).toContain(`${nextLeft} − ${nextRight}`)

    await press(app, 'Voir ma carte')
    expect(current(app)).toBe('Retour sur Terre')
    expect(app.findAll('[data-star="warm"]')).toHaveLength(1)
    await press(app, 'Cap sur la Lune')
    expect(app.findAll('[data-star="warm"]')).toHaveLength(0)
  })
})

describe('découpe maligne de soustraction', () => {
  it('explique les mauvaises coupes, puis passe par 10', async () => {
    const lit = { streak: 3, successDays: ['a', 'b'], touched: true, lit: true }
    const started = { streak: 1, successDays: ['a'], touched: true, lit: false }
    // Tout est su sauf quatre calculs : avec ce hasard fixe, c’est 13 − 6 qui sort.
    const records = {
      ...Object.fromEntries(SUBTRACTION.calculations.map((c) => [calculationId(c), lit])),
      '11−2': started,
      '12−4': started,
      '13−6': started,
      '12−6': started,
    }
    const services = fakeServices({ duration: 5, tested: true, subtractionTested: true, records })
    const app = await openApp(services, '/terre/mission')
    services.clock.set(1)
    await findPair(app)
    await press(app, 'Continuer')

    expect(app.text()).toContain('Découpe maligne')
    expect(app.text()).toContain('Comment couper 6 pour redescendre à 10\u00a0?')
    expect(app.find('.equation').text()).toBe('13 − 6')
    expect(app.find('[aria-label="3 jetons dehors"]').exists()).toBe(true)

    await press(app, '2 et 4')
    expect(app.text()).toContain('Avec 2, on reste au-dessus de 10.')
    await press(app, '4 et 2')
    expect(app.text()).toContain('Avec 4, on passe en dessous de 10.')

    await press(app, '3 et 3')
    expect(app.text()).toContain('Oui ! Tu es à 10.')
    expect(app.text()).toContain('13 − 3 − 3')
    expect(app.text()).toContain('10 − 3 = 7')
    expect(app.find('[aria-label="3 jetons retirés dehors"]').exists()).toBe(true)
    expect(app.findAll('.choice')).toHaveLength(0)

    await press(app, 'Continuer')
    expect(app.text()).not.toContain('Oui ! Tu es à 10.')
  })
})

describe('« Retour sur Terre » avec une addition mêlée', () => {
  it('la mission la pose, le bilan l’écrit avec son signe et la carte de la Lune l’allume', async () => {
    const almost = { streak: 2, successDays: ['a'], touched: true, lit: false }
    // Sous un quart : l’addition réussie est tirée.
    const services = {
      ...fakeServices({
        duration: 5,
        tested: true,
        subtractionTested: true,
        records: { '9+2': almost },
      }),
      random: () => 0.2,
    }
    const app = await openApp(services, '/terre/mission')
    await findPair(app)
    services.clock.set(3)
    await press(app, 'Continuer')
    expect(shownTerms(app)).toEqual([9, 2])
    await answer(app, 11)
    services.clock.set(5)
    await press(app, 'Suivant')

    expect(app.text()).toContain('Tu as allumé une étoile')
    expect(app.text()).toContain('9 + 2 = 11')

    await press(app, 'Voir ma carte')
    await press(app, 'Cap sur la Lune')
    expect(app.findAll('[data-star="known"]')).toHaveLength(1)
  })
})
