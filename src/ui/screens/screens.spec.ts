import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vite-plus/test'
import { createMemoryHistory } from 'vue-router'
import { EMPTY_PROGRESS, type Progress } from '../../application/ports'
import { writeBackup } from '../../application/progressFormat'
import { fakeServices } from '../../application/testing/fakeServices'
import { calculationId } from '../../domain/calculation/Calculation'
import { SUBTRACTION } from '../../domain/course/catalogue'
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

/** Les noms des tuiles affichées : des mondes sur l’accueil, des parcours dans un monde. */
const tiles = (app: VueWrapper) => app.findAll('.tile-name').map((name) => name.text())

/** Touche la tuile d’un monde ou d’un parcours. */
async function open(app: VueWrapper, ...names: string[]) {
  for (const name of names) {
    const tile = app.findAll('.tile').find((t) => t.find('.tile-name').text() === name)
    if (!tile) throw new Error(`Tuile introuvable : ${name}`)
    await tile.trigger('click', { button: 0 })
    await flushPromises()
  }
}

const title = (app: VueWrapper) => app.find('h1').text()

/** Le bouton retour d’Android. */
async function androidBack(app: VueWrapper) {
  app.vm.$router.back()
  await flushPromises()
}

/** De la carte d’un parcours jusqu’à l’accueil, par les boutons de retour. */
async function goHome(app: VueWrapper) {
  await press(app, 'Revenir aux parcours')
  await press(app, 'Revenir à l’accueil')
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
      fakeServices({ ...EMPTY_PROGRESS, testedCourses: ['addition'], records: { '9+2': lit } }),
      '/lune/completer',
    )

    expect(app.text()).toContain('1 étoile allumée sur 36')
    expect(app.findAll('[data-star="known"]')).toHaveLength(1)
  })

  it('la première fois, un test de départ de 10 questions', async () => {
    const app = await openApp(fakeServices(), '/lune/completer')
    await press(app, 'Décoller')

    for (let question = 1; question <= 10; question++) {
      expect(app.text()).toContain(`Question ${question} sur 10`)
      await press(app, 'Je ne sais pas encore')
    }

    expect(app.text()).toContain('Chasse aux dizaines')
  })

  it('une mission complète : chercher, comprendre, se tromper, revoir, réussir, terminer', async () => {
    const services = fakeServices({ ...EMPTY_PROGRESS, testedCourses: ['addition'] })
    const app = await openApp(services, '/lune/completer')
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
    const services = fakeServices({ ...EMPTY_PROGRESS, testedCourses: ['addition'] })
    const app = await openApp(services)
    await open(app, 'Retour sur Terre', 'Redescendre à 10')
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

describe('« Retour sur Terre »', () => {
  const lit = { streak: 3, successDays: ['a', 'b'], touched: true, lit: true }
  const stars = (app: VueWrapper) => app.findAll('[data-star]')

  it('chaque parcours du retour a sa carte et ses étoiles', async () => {
    const records = { '11−2': lit, '11−9': lit, '18−9': lit }
    const app = await openApp(
      fakeServices({ ...EMPTY_PROGRESS, testedCourses: ['addition'], records }),
    )
    await open(app, 'Retour sur Terre', 'Redescendre à 10')

    expect(title(app)).toBe('Redescendre à 10')
    expect(app.text()).toContain('2 étoiles allumées sur 20')
    const known = () =>
      stars(app).flatMap((star, i) => (star.attributes('data-star') === 'known' ? [i] : []))
    // 11 − 2 ouvre le parcours ; le double 18 − 9 le termine.
    expect(known()).toEqual([0, 19])

    await press(app, 'Revenir aux parcours')
    await open(app, 'Trouver ce qui manque')

    expect(title(app)).toBe('Trouver ce qui manque')
    expect(app.text()).toContain('1 étoile allumée sur 16')
    expect(known()).toEqual([0])
  })

  it('le trajet va de la Terre vers la Lune à l’aller, et en sens inverse au retour', async () => {
    const app = await openApp(fakeServices(), '/lune/completer')
    const rise = () =>
      Number(stars(app).at(-1)!.attributes('y')) - Number(stars(app)[0]!.attributes('y'))
    expect(rise()).toBeLessThan(0)

    await goHome(app)
    await open(app, 'Retour sur Terre', 'Redescendre à 10')

    expect(rise()).toBeGreaterThan(0)
  })

  it('toucher un jeton une fois le calcul fini, ou trop tôt, ne retire rien', async () => {
    const services = fakeServices({ ...EMPTY_PROGRESS, testedCourses: ['addition', 'subtraction'] })
    services.clock.set(0)
    const app = await openApp(services, '/terre/redescendre/mission')
    services.clock.set(1)
    await findPair(app)
    await press(app, 'Continuer')
    const touchRocketToken = () => app.find('.rocket .cell').trigger('click')

    // Tant qu’il reste des jetons dehors, ceux de la fusée ne se retirent pas.
    await touchRocketToken()
    expect(rewriting(app)).toBe('14 − 5 = ?')

    for (let i = 0; i < 4; i++) await press(app, 'Retirer un jeton dehors')
    await press(app, 'Retirer un jeton de la fusée')
    await touchRocketToken()

    expect(rewriting(app)).toBe('14 − 5 = 10 − 1 = 9')
    await press(app, 'Continuer')
  })

  it('une mission : retirer les jetons, se tromper, revoir, réussir, retrouver la carte', async () => {
    const services = fakeServices({ ...EMPTY_PROGRESS, testedCourses: ['subtraction'] })
    const app = await openApp(services)
    await open(app, 'Retour sur Terre', 'Redescendre à 10')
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
    expect(title(app)).toBe('Redescendre à 10')
    expect(app.findAll('[data-star="warm"]')).toHaveLength(1)
    await goHome(app)
    await open(app, 'Cap sur la Lune', 'Compléter à 10')
    expect(app.findAll('[data-star="warm"]')).toHaveLength(0)
  })
})

describe('découpe maligne de soustraction', () => {
  it('explique les mauvaises coupes, puis passe par 10', async () => {
    const lit = { streak: 3, successDays: ['a', 'b'], touched: true, lit: true }
    const started = { streak: 1, successDays: ['a'], touched: true, lit: false }
    // Tout est su sauf quatre calculs : avec ce hasard fixe, c’est 13 − 6 qui sort.
    const records = {
      ...Object.fromEntries(SUBTRACTION.stars.map((c) => [calculationId(c), lit])),
      '11−2': started,
      '12−4': started,
      '13−6': started,
      '12−6': started,
    }
    const services = fakeServices({
      ...EMPTY_PROGRESS,
      testedCourses: ['addition', 'subtraction'],
      records,
    })
    const app = await openApp(services, '/terre/redescendre/mission')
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
        ...EMPTY_PROGRESS,
        testedCourses: ['addition', 'subtraction'],
        records: { '9+2': almost },
      }),
      random: () => 0.2,
    }
    const app = await openApp(services, '/terre/redescendre/mission')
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
    await goHome(app)
    await open(app, 'Cap sur la Lune', 'Compléter à 10')
    expect(app.findAll('[data-star="known"]')).toHaveLength(1)
  })
})

describe('« Trouver ce qui manque »', () => {
  const ready = () =>
    fakeServices({ ...EMPTY_PROGRESS, testedCourses: ['addition', 'missingPart'] })

  it('une mission : ajouter les jetons, répondre à trou, revoir, retrouver sa carte', async () => {
    const services = ready()
    const app = await openApp(services)
    await open(app, 'Retour sur Terre', 'Trouver ce qui manque')
    await press(app, 'Décoller')

    services.clock.set(1)
    await findPair(app)
    await press(app, 'Continuer')
    expect(app.text()).toContain('Trouve ce qui manque')
    const [total, known] = shownSubtraction(app)
    expect(rewriting(app)).toBe(`${known} + ? = ${total}`)
    for (let token = 1; token <= total - known; token++) await press(app, 'Ajouter un jeton')
    expect(app.text()).toContain(
      `Il manquait ${10 - known} + ${total - 10}, donc ${total - known}.`,
    )
    expect(rewriting(app)).toBe(`${total} − ${known} = ${total - known}`)
    expect(app.text()).not.toContain('Ajouter un jeton')

    services.clock.set(3)
    await press(app, 'Continuer')
    const [left, right] = shownSubtraction(app)
    await answer(app, left - right)
    await press(app, 'Suivant')

    const gap = /(\d)\s*\+\s*\?\s*=\s*(\d+)/.exec(app.find('.equation').text())!
    const [shown, sum] = [Number(gap[1]), Number(gap[2])]
    await answer(app, 1)
    await press(app, 'Montre-moi')
    expect(app.find('.equation').text()).toBe(`${shown} + ? = ${sum}`)
    expect(app.text()).toContain(`De ${shown} à 10, il manque ${10 - shown}.`)
    expect(app.text()).toContain(`Donc ${sum} − ${shown} = ${sum - shown}.`)
    await press(app, 'Je le refais')
    await answer(app, sum - shown)
    expect(app.text()).toContain(`Oui, c’est ${sum - shown}`)

    services.clock.set(5)
    await press(app, 'Suivant')
    await press(app, 'Voir ma carte')
    expect(title(app)).toBe('Trouver ce qui manque')
    expect(app.text()).toContain('sur 16')
    expect(app.findAll('[data-star="warm"]')).toHaveLength(1)
  })

  it('les trois cartes remplissent la même hauteur et le même bord', async () => {
    const app = await openApp(ready(), '/terre/redescendre')
    const box = () => {
      const stars = app.findAll('[data-star]')
      const at = (name: 'x' | 'y') => stars.map((star) => Number(star.attributes(name)))
      return [
        Math.min(...at('x')),
        Math.max(...at('x')),
        Math.min(...at('y')),
        Math.max(...at('y')),
      ]
    }
    const twenty = box()

    await press(app, 'Revenir aux parcours')
    await open(app, 'Trouver ce qui manque')

    expect(box()).toEqual(twenty)
    await goHome(app)
    await open(app, 'Cap sur la Lune', 'Compléter à 10')
    expect(box()).toEqual(twenty.map((value, i) => (i < 2 ? value : expect.any(Number))))
  })
})

describe('navigation', () => {
  const lit = { streak: 3, successDays: ['a', 'b'], touched: true, lit: true }

  it('s’ouvre sur les mondes, avec leurs étoiles allumées', async () => {
    const records = { '9+2': lit, '11−2': lit, '12−9': lit }
    const app = await openApp(fakeServices({ ...EMPTY_PROGRESS, records }))

    expect(title(app)).toBe('Où partons-nous ?')
    expect(tiles(app)).toEqual(['Cap sur la Lune', 'Retour sur Terre', 'Cap sur Mars'])
    expect(app.text()).toContain('1 étoile allumée sur 40')
    expect(app.text()).toContain('2 étoiles allumées sur 40')
    expect(app.findAll('[data-star]')).toHaveLength(0)
  })

  it('un monde montre ses parcours, dans l’ordre d’apprentissage', async () => {
    const app = await openApp()

    await open(app, 'Cap sur la Lune')
    expect(title(app)).toBe('Cap sur la Lune')
    expect(tiles(app)).toEqual(['Compléter à 10', 'Ajouter 9, 19, 29…'])

    await press(app, 'Revenir à l’accueil')
    await open(app, 'Retour sur Terre')
    expect(tiles(app)).toEqual(['Redescendre à 10', 'Trouver ce qui manque', 'Retirer 9, 19, 29…'])
  })

  it('le retour d’Android remonte de la carte au monde, puis à l’accueil', async () => {
    const app = await openApp()
    await open(app, 'Retour sur Terre', 'Trouver ce qui manque')

    await androidBack(app)
    expect(title(app)).toBe('Retour sur Terre')
    await androidBack(app)
    expect(title(app)).toBe('Où partons-nous ?')
  })

  it('ne propose pas de reprendre avant la première mission', async () => {
    const app = await openApp()

    expect(app.text()).not.toContain('Reprendre')
  })

  it('« Reprendre » ouvre la carte du dernier parcours joué, sans lancer la mission', async () => {
    const app = await openApp(fakeServices({ ...EMPTY_PROGRESS, lastCourse: 'missingPart' }))

    await press(app, 'Reprendre\u00a0: Trouver ce qui manque')

    expect(title(app)).toBe('Trouver ce qui manque')
    await androidBack(app)
    expect(title(app)).toBe('Retour sur Terre')
    await androidBack(app)
    expect(title(app)).toBe('Où partons-nous ?')
  })

  it('propose de reprendre après un décollage', async () => {
    const app = await openApp()
    await open(app, 'Cap sur la Lune', 'Compléter à 10')
    await press(app, 'Décoller')
    await press(app, 'Revenir à la carte')
    await goHome(app)

    expect(app.text()).toContain('Reprendre\u00a0: Compléter à 10')
  })

  it('ne garde l’Espace adulte que sur l’accueil', async () => {
    const app = await openApp()
    expect(app.text()).toContain('Espace adulte')

    await open(app, 'Cap sur la Lune')
    expect(app.text()).not.toContain('Espace adulte')
    await open(app, 'Compléter à 10')
    expect(app.text()).not.toContain('Espace adulte')
  })

  it.each(['/inconnu', '/mission'])('ramène à l’accueil depuis %s', async (path) => {
    const app = await openApp(fakeServices(), path)

    expect(title(app)).toBe('Où partons-nous ?')
  })
})

describe('« Cap sur Mars »', () => {
  const lit = { streak: 3, successDays: ['a', 'b'], touched: true, lit: true }
  const stars = (app: VueWrapper) => app.findAll('[data-star]')

  it('de l’accueil à la carte : « Le 5 » et ses 7 étoiles, de la Terre à Mars', async () => {
    // L'étoile de 5 × 3, la première de la carte.
    const records = { '3×5': lit }
    const app = await openApp(fakeServices({ ...EMPTY_PROGRESS, records }))
    expect(app.text()).toContain('1 étoile allumée sur 32')

    await open(app, 'Cap sur Mars')
    expect(tiles(app)).toEqual(['Le 5', '3 et 4', '6 à 9', '× 10 et × 100'])
    await open(app, 'Le 5')

    expect(title(app)).toBe('Le 5')
    expect(stars(app).map((star) => star.attributes('data-star'))).toEqual([
      'known',
      'new',
      'new',
      'new',
      'new',
      'new',
      'new',
    ])
    expect(app.find('.map text').text()).toBe('Mars')
    expect(Number(stars(app).at(-1)!.attributes('y'))).toBeLessThan(
      Number(stars(app)[0]!.attributes('y')),
    )
  })

  it.each([
    ['3 et 4', 11],
    ['6 à 9', 10],
  ])('la carte « %s » a %i étoiles et mène à Mars', async (name, count) => {
    const app = await openApp(fakeServices(), '/mars')

    await open(app, name)

    expect(title(app)).toBe(name)
    expect(stars(app)).toHaveLength(count)
    expect(app.find('.map text').text()).toBe('Mars')
  })

  it('« 3 et 4 » : 10 questions au test de départ, puis le rectangle à couper', async () => {
    const app = await openApp(fakeServices(), '/mars/trois-quatre')
    await press(app, 'Décoller')

    for (let question = 1; question <= 10; question++) {
      expect(app.text()).toContain(`Question ${question} sur 10`)
      await press(app, 'Je ne sais pas encore')
    }

    expect(app.text()).toContain('Comprendre, étape 1 sur 3')
    await press(app, 'Couper')
    expect(app.text()).toContain('Ajoute les morceaux')
  })

  it('une mission : test de départ, rectangle, erreur, aide, calcul à trou, bilan', async () => {
    const services = fakeServices()
    const app = await openApp(services, '/mars/cinq')
    await press(app, 'Décoller')

    for (let question = 1; question <= 7; question++) {
      expect(app.text()).toContain(`Question ${question} sur 7`)
      await press(app, 'Je ne sais pas encore')
    }

    expect(app.text()).toContain('Comprendre, étape 1 sur 3')
    // Avec ce hasard fixe : 5 × 6.
    expect(app.find('.equation').text()).toBe('5 × 6')
    await press(app, 'Couper')
    await press(app, 'Tourner')
    services.clock.set(2)
    await press(app, 'Continuer')

    expect(app.text()).toContain('S’exercer, étape 2 sur 3')
    const shown = () => app.find('.equation').text().replace(/\s+/g, ' ')
    const first = Number(/5 × (\d)/.exec(shown())![1])
    expect(app.text()).not.toContain('Je veux voir la fusée')
    await press(app, 'Je veux voir le rectangle')
    expect(app.text()).toContain('Regarde le rectangle')
    await press(app, 'Je le refais')
    await answer(app, 5 * first)
    expect(app.text()).toContain(`Oui, c’est ${5 * first}`)

    await press(app, 'Suivant')
    expect(app.text()).toContain('Quel est le nombre caché ?')
    const [, total] = /×\s*\?\s*=\s*(\d+)/.exec(app.find('.equation').text())!
    expect(app.find('.equation').text()).toContain('×')
    await answer(app, 1)
    await press(app, 'Montre-moi')
    await press(app, 'Je le refais')
    await answer(app, Number(total) / 5)
    expect(app.text()).toContain(`Oui, c’est ${Number(total) / 5}`)

    services.clock.set(5)
    await press(app, 'Suivant')
    expect(app.text()).toContain('Mission terminée')
    await press(app, 'Voir ma carte')
    expect(title(app)).toBe('Le 5')
  })

  it('l’Espace adulte compte les étoiles de Mars, à l’export comme à l’import', async () => {
    const onMars: Progress = {
      ...EMPTY_PROGRESS,
      testedCourses: ['timesFive', 'timesThreeFour', 'timesSixToNine'],
      lastCourse: 'timesSixToNine',
      records: { '3×5': lit, '5×8': lit, '3×8': lit, '7×8': lit },
    }
    const services = fakeServices()
    const app = await openApp(services, '/adulte')

    await chooseFile(app, writeBackup(onMars, '2026-12-20'))
    expect(app.text()).toContain('Sur cet appareil : 0 sur la Lune, 0 sur Terre, 0 sur Mars')
    expect(app.text()).toContain(
      'Dans le fichier du 20/12/2026 : 0 sur la Lune, 0 sur Terre, 4 sur Mars',
    )
    await press(app, 'Remplacer')

    expect(services.repository.load()).toEqual(onMars)
    expect(app.text()).toContain('4 étoiles allumées sur 32')
    expect(app.text()).toContain('Reprendre\u00a0: 6 à 9')
  })
})

describe('« × 10 et × 100 »', () => {
  const equation = (app: VueWrapper) => app.find('.equation').text().replace(/\s+/g, ' ')
  const typed = (app: VueWrapper) => app.find('output').text()

  /** Le nombre que le calcul affiché fait glisser, et son multiplicateur. */
  function shown(app: VueWrapper) {
    const [left, right] = equation(app).match(/\d+/g)!.map(Number)
    const swapped = left === 10 || left === 100
    const [number, by] = swapped ? [right!, left!] : [left!, right!]
    return { number, by, product: number * by }
  }

  /** Le nom du palier d’un calcul. */
  const tierName = ({ number, by }: { number: number; by: number }) =>
    `${['Un chiffre', 'Deux chiffres', 'Trois chiffres'][String(number).length - 1]} × ${by}`

  async function type(app: VueWrapper, digits: string) {
    for (const digit of digits) {
      await app
        .findAll('.key')
        .find((key) => key.text() === digit)!
        .trigger('click')
    }
  }

  it('sa carte a quatre étoiles et mène à Mars', async () => {
    const app = await openApp(fakeServices(), '/mars')

    await open(app, '× 10 et × 100')

    expect(title(app)).toBe('× 10 et × 100')
    expect(app.findAll('[data-star]')).toHaveLength(4)
    expect(app.find('.map text').text()).toBe('Mars')
    expect(app.text()).toContain('0 étoile allumée sur 4')
  })

  it('accepte quatre chiffres au pavé, avec l’espace des milliers', async () => {
    const app = await openApp(fakeServices(), '/mars/dix-cent')
    await press(app, 'Décoller')

    await type(app, '5500')
    expect(typed(app)).toBe('5\u00a0500')
    await type(app, '1')
    expect(typed(app)).toBe('5\u00a0001')
  })

  it('garde deux chiffres au pavé pour les tables', async () => {
    const app = await openApp(fakeServices(), '/mars/cinq')
    await press(app, 'Décoller')

    await type(app, '123')

    expect(typed(app)).toBe('23')
  })

  it('une mission : test de départ, glisse-nombres, aide, bilan avec le nom des paliers', async () => {
    const services = fakeServices()
    const app = await openApp(services, '/mars/dix-cent')
    await press(app, 'Décoller')

    for (let question = 1; question <= 4; question++) {
      expect(app.text()).toContain(`Question ${question} sur 4`)
      await press(app, 'Je ne sais pas encore')
    }

    expect(app.text()).toContain('Comprendre, étape 1 sur 3')
    expect(app.text()).toContain('Fais glisser les chiffres')
    // Avec ce hasard fixe : un calcul × 100.
    expect(shown(app).by).toBe(100)
    await press(app, 'Glisser d’un rang')
    await press(app, 'Glisser d’un rang')
    await press(app, 'Place libre des dizaines : mettre un zéro')
    await press(app, 'Place libre des unités : mettre un zéro')
    services.clock.set(1)
    await press(app, 'Continuer')

    expect(app.text()).toContain('S’exercer, étape 2 sur 3')
    const first = shown(app)
    expect(app.text()).not.toContain('Je veux voir le rectangle')
    await press(app, 'Je veux voir le tableau')
    expect(app.text()).toContain('Regarde le tableau')
    await press(app, 'Je le refais')
    await answer(app, first.product)
    expect(app.text()).toContain('Oui, c’est')

    await press(app, 'Suivant')
    const second = shown(app)
    await answer(app, second.product)
    services.clock.set(5)
    await press(app, 'Suivant')

    expect(app.text()).toContain('Mission terminée')
    // La première réponse, aidée, ne compte pas : un seul des deux paliers chauffe.
    const warm = app.findAll('.list li').map((li) => li.text())
    expect(warm).toEqual([tierName(second)])
    await press(app, 'Voir ma carte')
    expect(app.findAll('[data-star="warm"]')).toHaveLength(1)
  })

  it('l’Espace adulte compte ses étoiles, à l’export comme à l’import', async () => {
    const lit = { streak: 3, successDays: ['a', 'b'], touched: true, lit: true }
    const progress: Progress = {
      ...EMPTY_PROGRESS,
      testedCourses: ['timesTenHundred'],
      lastCourse: 'timesTenHundred',
      records: { 'palier:deux-chiffres-x10': lit, 'palier:un-chiffre-x100': lit },
    }
    const services = fakeServices()
    const app = await openApp(services, '/adulte')

    await chooseFile(app, writeBackup(progress, '2026-12-20'))
    expect(app.text()).toContain(
      'Dans le fichier du 20/12/2026 : 0 sur la Lune, 0 sur Terre, 2 sur Mars',
    )
    await press(app, 'Remplacer')

    expect(services.repository.load()).toEqual(progress)
    expect(app.text()).toContain('2 étoiles allumées sur 32')
    expect(app.text()).toContain('Reprendre\u00a0: × 10 et × 100')
  })
})

describe('« Ajouter 9, 19, 29… »', () => {
  /** Les deux nombres de l’addition affichée. */
  function shown(app: VueWrapper): [number, number] {
    const [left, right] = app.find('.equation').text().match(/\d+/g)!.map(Number)
    return [left!, right!]
  }

  it('sa carte va à la Lune, avec ses quatre étoiles nommées et la précision sur « 18 à 39 »', async () => {
    const app = await openApp(fakeServices(), '/lune')

    await open(app, 'Ajouter 9, 19, 29…')

    expect(title(app)).toBe('Ajouter 9, 19, 29…')
    // Un nom long tient sur deux lignes.
    const names = app.findAll('.map .name').map((name) =>
      name
        .findAll('tspan')
        .map((line) => line.text())
        .join(' / '),
    )
    expect(names).toEqual([
      '+ 8 ou 9',
      '+ 18 à 39',
      '+ 8 ou 9 / en passant 100',
      '+ 18 à 39 / en passant 100',
    ])
    expect(app.text()).toContain('La Lune')
    expect(app.text()).toContain('« 18 à 39 » : seulement les nombres finissant par 8 ou 9.')
    expect(app.text()).toContain('0 étoile allumée sur 4')
    expect(app.find('.map').attributes('aria-label')).toContain(
      '+ 8 ou 9, en passant 100 : à découvrir',
    )
  })

  it('saisit une réponse à trois chiffres, au test de départ comme en s’exerçant', async () => {
    const type138 = async (app: VueWrapper) => {
      for (const digit of '138') {
        await app
          .findAll('.key')
          .find((key) => key.text() === digit)!
          .trigger('click')
      }
      return app.find('output').text()
    }
    const placing = await openApp(fakeServices(), '/lune/ajouter')
    await press(placing, 'Décoller')

    expect(await type138(placing)).toBe('138')

    const services = fakeServices({ ...EMPTY_PROGRESS, testedCourses: ['addNearTens'] })
    const practising = await openApp(services, '/lune/ajouter')
    await press(practising, 'Décoller')
    const [, added] = shown(practising)
    const jump = Math.ceil(added / 10) * 10
    await press(practising, `+ ${jump}`)
    await press(practising, `− ${jump - added}`)
    services.clock.set(2)
    await press(practising, 'Continuer')

    expect(await type138(practising)).toBe('138')
  })

  it('ne nomme pas les étoiles des autres parcours', async () => {
    const app = await openApp(fakeServices(), '/mars/dix-cent')

    expect(app.findAll('.map text').map((t) => t.text())).toEqual(['Mars'])
    expect(app.text()).not.toContain('seulement les nombres')
  })

  it('une mission : test de départ, ligne à sauts, aide, bilan avec le nom des paliers', async () => {
    const services = fakeServices()
    const app = await openApp(services, '/lune/ajouter')
    await press(app, 'Décoller')

    for (let question = 1; question <= 4; question++) {
      expect(app.text()).toContain(`Question ${question} sur 4`)
      await press(app, 'Je ne sais pas encore')
    }

    expect(app.text()).toContain('Comprendre, étape 1 sur 3')
    const [, added] = shown(app)
    const jump = Math.ceil(added / 10) * 10
    await press(app, `+ ${jump}`)
    await press(app, `− ${jump - added}`)
    services.clock.set(2)
    await press(app, 'Continuer')

    expect(app.text()).toContain('S’exercer, étape 2 sur 3')
    const [first, plus] = shown(app)
    await answer(app, 1)
    await press(app, 'Montre-moi')
    expect(app.text()).toContain('Regarde la ligne')
    await press(app, 'Je le refais')
    expect(app.text()).toContain('Je veux voir la ligne')
    await answer(app, first + plus)
    expect(app.text()).toContain(`Oui, c’est ${first + plus}`)

    await press(app, 'Suivant')
    const [start, number] = shown(app)
    await answer(app, start + number)
    services.clock.set(5)
    await press(app, 'Suivant')

    expect(app.text()).toContain('Mission terminée')
    // La première réponse, fausse puis aidée, ne compte pas : un seul palier chauffe.
    const past = start + Math.ceil(number / 10) * 10 >= 100 ? ', en passant 100' : ''
    expect(app.findAll('.list li').map((li) => li.text())).toEqual([
      `${number < 10 ? '+ 8 ou 9' : '+ 18 à 39'}${past}`,
    ])
    await press(app, 'Voir ma carte')
    expect(app.findAll('[data-star="warm"]')).toHaveLength(1)
  })

  it('l’Espace adulte compte ses étoiles, à l’export comme à l’import', async () => {
    const lit = { streak: 3, successDays: ['a', 'b'], touched: true, lit: true }
    const progress: Progress = {
      ...EMPTY_PROGRESS,
      testedCourses: ['addNearTens'],
      lastCourse: 'addNearTens',
      records: { 'palier:ajout-8-9': lit, 'palier:ajout-18-39-passe-100': lit },
    }
    const services = fakeServices()
    const app = await openApp(services, '/adulte')

    await chooseFile(app, writeBackup(progress, '2026-12-20'))
    expect(app.text()).toContain(
      'Dans le fichier du 20/12/2026 : 2 sur la Lune, 0 sur Terre, 0 sur Mars',
    )
    await press(app, 'Remplacer')

    expect(services.repository.load()).toEqual(progress)
    expect(app.text()).toContain('2 étoiles allumées sur 40')
    expect(app.text()).toContain('Reprendre\u00a0: Ajouter 9, 19, 29…')
  })
})

describe('« Retirer 9, 19, 29… »', () => {
  /** Les deux nombres de la soustraction affichée. */
  function shown(app: VueWrapper): [number, number] {
    const [left, right] = app.find('.equation').text().match(/\d+/g)!.map(Number)
    return [left!, right!]
  }

  /** Choisit les deux sauts de la soustraction affichée. */
  async function jumpBack(app: VueWrapper) {
    const [, removed] = shown(app)
    const jump = Math.ceil(removed / 10) * 10
    await press(app, `− ${jump}`)
    await press(app, `+ ${jump - removed}`)
  }

  it('est le troisième parcours du retour, sa carte va de la Lune à la Terre', async () => {
    const app = await openApp(fakeServices(), '/terre')

    await open(app, 'Retirer 9, 19, 29…')

    expect(title(app)).toBe('Retirer 9, 19, 29…')
    const names = app.findAll('.map .name').map((name) =>
      name
        .findAll('tspan')
        .map((line) => line.text())
        .join(' / '),
    )
    expect(names).toEqual([
      '− 8 ou 9',
      '− 18 à 39',
      '− 8 ou 9 / en passant 100',
      '− 18 à 39 / en passant 100',
    ])
    expect(app.text()).toContain('La Lune')
    const stars = app.findAll('[data-star]')
    // La première étoile est près de la Lune, en haut.
    expect(Number(stars[0]!.attributes('y'))).toBeLessThan(Number(stars[3]!.attributes('y')))
    expect(app.text()).toContain('« 18 à 39 » : seulement les nombres finissant par 8 ou 9.')
    expect(app.text()).toContain('0 étoile allumée sur 4')
  })

  it('une mission : test de départ, ligne à sauts, aide, bilan avec le nom des paliers', async () => {
    const services = fakeServices()
    const app = await openApp(services, '/terre/retirer')
    await press(app, 'Décoller')

    for (let question = 1; question <= 4; question++) {
      expect(app.text()).toContain(`Question ${question} sur 4`)
      await press(app, 'Je ne sais pas encore')
    }

    expect(app.text()).toContain('Comprendre, étape 1 sur 3')
    await jumpBack(app)
    services.clock.set(2)
    await press(app, 'Continuer')

    expect(app.text()).toContain('S’exercer, étape 2 sur 3')
    const [first, minus] = shown(app)
    await answer(app, 1)
    await press(app, 'Montre-moi')
    expect(app.text()).toContain('Regarde la ligne')
    await press(app, 'Je le refais')
    expect(app.text()).toContain('Je veux voir la ligne')
    await answer(app, first - minus)
    expect(app.text()).toContain(`Oui, c’est ${first - minus}`)

    await press(app, 'Suivant')
    const [start, number] = shown(app)
    await answer(app, start - number)
    services.clock.set(5)
    await press(app, 'Suivant')

    expect(app.text()).toContain('Mission terminée')
    // La première réponse, fausse puis aidée, ne compte pas : un seul palier chauffe.
    const past = start >= 100 ? ', en passant 100' : ''
    expect(app.findAll('.list li').map((li) => li.text())).toEqual([
      `${number < 10 ? '− 8 ou 9' : '− 18 à 39'}${past}`,
    ])
    await press(app, 'Voir ma carte')
    expect(app.findAll('[data-star="warm"]')).toHaveLength(1)
  })

  it('l’Espace adulte compte ses étoiles, à l’export comme à l’import', async () => {
    const lit = { streak: 3, successDays: ['a', 'b'], touched: true, lit: true }
    const progress: Progress = {
      ...EMPTY_PROGRESS,
      testedCourses: ['subtractNearTens'],
      lastCourse: 'subtractNearTens',
      records: { 'palier:retrait-8-9': lit, 'palier:retrait-18-39-passe-100': lit },
    }
    const services = fakeServices()
    const app = await openApp(services, '/adulte')

    await chooseFile(app, writeBackup(progress, '2026-12-20'))
    expect(app.text()).toContain(
      'Dans le fichier du 20/12/2026 : 0 sur la Lune, 2 sur Terre, 0 sur Mars',
    )
    await press(app, 'Remplacer')

    expect(services.repository.load()).toEqual(progress)
    expect(app.text()).toContain('2 étoiles allumées sur 40')
    expect(app.text()).toContain('Reprendre\u00a0: Retirer 9, 19, 29…')
  })
})

/** Retient ce que l’application fait télécharger. */
function watchDownloads() {
  const downloads: { name: string; content: Blob }[] = []
  let content: Blob
  vi.spyOn(URL, 'createObjectURL').mockImplementation((blob) => {
    content = blob as Blob
    return 'blob:calculus'
  })
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    if (this.download) downloads.push({ name: this.download, content })
  })
  return downloads
}

async function chooseFile(app: VueWrapper, content: string) {
  const input = app.find('input[type="file"]')
  const files = [new File([content], 'progression.json', { type: 'application/json' })]
  Object.defineProperty(input.element, 'files', { value: files, configurable: true })
  await input.trigger('change')
  await flushPromises()
}

describe('espace adulte', () => {
  afterEach(() => vi.restoreAllMocks())

  const lit = { streak: 3, successDays: ['a', 'b'], touched: true, lit: true }
  const onDevice: Progress = {
    ...EMPTY_PROGRESS,
    testedCourses: ['addition'],
    records: { '9+2': lit },
  }
  const elsewhere: Progress = {
    duration: 10,
    testedCourses: ['addition', 'subtraction', 'missingPart'],
    lastCourse: 'subtraction',
    records: { '9+2': lit, '9+3': lit, '11−2': lit, '12−9': lit },
  }
  const fileOf = (content: object) =>
    JSON.stringify({ app: 'calculus', version: 2, exportedOn: '2026-12-20', ...content })

  async function openAdult(progress = onDevice) {
    const services = fakeServices(progress)
    const app = await openApp(services)
    await press(app, 'Espace adulte')
    return { app, services }
  }

  it('exporte la progression dans un fichier JSON daté', async () => {
    const downloads = watchDownloads()
    const { app } = await openAdult()

    await press(app, 'Exporter la progression')

    expect(downloads).toHaveLength(1)
    expect(downloads[0]!.name).toBe('calculus-progression-2026-12-26.json')
    expect(downloads[0]!.content.type).toBe('application/json')
    expect(JSON.parse(await downloads[0]!.content.text())).toEqual({
      app: 'calculus',
      version: 2,
      exportedOn: '2026-12-26',
      ...onDevice,
    })
  })

  it('compare les étoiles, remplace la progression et revient à l’accueil', async () => {
    const { app, services } = await openAdult()

    await chooseFile(app, fileOf(elsewhere))

    expect(app.text()).toContain('Sur cet appareil : 1 sur la Lune, 0 sur Terre')
    expect(app.text()).toContain('Dans le fichier du 20/12/2026 : 2 sur la Lune, 2 sur Terre')
    expect(services.repository.load()).toEqual(onDevice)

    await press(app, 'Remplacer')

    expect(services.repository.load()).toEqual(elsewhere)
    expect(app.text()).toContain('Progression importée')
    expect(app.text()).toContain('2 étoiles allumées sur 40')

    await open(app, 'Retour sur Terre')
    await press(app, 'Revenir à l’accueil')
    expect(app.text()).not.toContain('Progression importée')
  })

  it.each([
    'pas du JSON',
    '{"version":1,"duration":5,"records":{}}',
    '{"app":"calculus","version":99,"duration":5,"records":{}}',
    '{"app":"calculus","version":1,"duration":5,"records":{"9+2":{}}}',
  ])('refuse un fichier non reconnu sans rien changer : %s', async (content) => {
    const { app, services } = await openAdult()

    await chooseFile(app, content)

    expect(app.find('[role="alert"]').text()).toContain('n’est pas une progression Calculus')
    expect(app.findAll('button').map((b) => b.text())).not.toContain('Remplacer')
    expect(services.repository.load()).toEqual(onDevice)
  })

  it('réinitialise après confirmation, et propose d’exporter avant', async () => {
    const downloads = watchDownloads()
    const { app, services } = await openAdult()

    await press(app, 'Réinitialiser')
    expect(app.text()).toContain('Sur cet appareil : 1 sur la Lune, 0 sur Terre')
    await press(app, 'Exporter d’abord')
    expect(downloads).toHaveLength(1)
    expect(services.repository.load()).toEqual(onDevice)

    await press(app, 'Effacer')

    expect(services.repository.load()).toEqual(EMPTY_PROGRESS)
    expect(app.text()).toContain('Progression effacée')
    expect(app.text()).toContain('0 étoile allumée sur 40')
  })

  it('annuler ne change rien', async () => {
    const { app, services } = await openAdult()

    await press(app, 'Réinitialiser')
    await press(app, 'Annuler')
    await chooseFile(app, fileOf(elsewhere))
    await press(app, 'Annuler')

    expect(services.repository.load()).toEqual(onDevice)
    expect(app.text()).toContain('Réinitialiser')
  })
})
