import { expect, test, type Page } from '@playwright/test'

async function answer(page: Page, value: number) {
  for (const digit of String(value)) {
    await page.locator('.key', { hasText: digit }).click()
  }
  await page.getByRole('button', { name: 'Valider' }).click()
}

/** Les deux nombres du calcul affiché. */
async function shown(page: Page): Promise<[number, number]> {
  const [left, right] = (await page.locator('.equation').innerText()).match(/\d+/g)!.map(Number)
  return [left!, right!]
}

/** Rien ne dépasse de l'écran, ni en hauteur ni en largeur. */
async function fitsScreen(page: Page) {
  const overflow = await page.evaluate(() => {
    const { scrollWidth, scrollHeight, clientWidth, clientHeight } = document.documentElement
    return [scrollWidth - clientWidth, scrollHeight - clientHeight]
  })
  expect(overflow).toEqual([0, 0])
}

async function choose(page: Page, jump: string) {
  const button = page.getByRole('button', { name: jump, exact: true })
  await expect(button).toBeInViewport({ ratio: 1 })
  await button.click()
  await fitsScreen(page)
}

/** Ce qui distingue les deux parcours. */
interface Course {
  readonly world: string
  readonly title: string
  /** Le signe du grand saut, et celui du retour. */
  readonly signs: readonly [string, string]
  readonly resultOf: (left: number, right: number) => number
  /** Le calcul affiché passe-t-il 100 ? */
  readonly pastHundred: (calculation: [number, number]) => boolean
  /** Un calcul que la mission doit poser quand le hasard est au plus haut. */
  readonly largest: string
}

const nextTen = (number: number) => Math.ceil(number / 10) * 10

const COURSES: readonly Course[] = [
  {
    world: 'Cap sur la Lune',
    title: 'Ajouter 9, 19, 29…',
    signs: ['+', '−'],
    resultOf: (left, right) => left + right,
    pastHundred: ([start, added]) => start + nextTen(added) >= 100,
    // 99 + 39 = 138 : le plus grand calcul du parcours.
    largest: '99,39',
  },
  {
    world: 'Retour sur Terre',
    title: 'Retirer 9, 19, 29…',
    signs: ['−', '+'],
    resultOf: (left, right) => left - right,
    pastHundred: ([start]) => start >= 100,
    // Le plus grand départ du parcours.
    largest: '137,39',
  },
]

/** Choisit les deux sauts, avec une erreur à chacun quand `mistakes` le demande. */
async function jump(page: Page, { signs, pastHundred }: Course, mistakes: boolean) {
  const calculation = await shown(page)
  const [start, number] = calculation
  const [forth, back] = signs
  const ten = nextTen(number)
  const line = page.getByRole('img', { name: /^Ligne/ })
  await expect(line).toBeInViewport({ ratio: 1 })
  await fitsScreen(page)
  if (mistakes) {
    // Un grand saut voisin du bon.
    await choose(page, `${forth} ${ten === 10 ? 20 : ten - 10}`)
  }
  await choose(page, `${forth} ${ten}`)
  if (mistakes) {
    // Dans l'autre sens, puis de l'autre taille : son retour est le plus long.
    await choose(page, `${forth} ${ten - number}`)
    await choose(page, `${back} ${3 - (ten - number)}`)
  }
  await choose(page, `${back} ${ten - number}`)
  await expect(line).toBeInViewport({ ratio: 1 })
  // Partir de 100 pile ne le franchit pas.
  if (pastHundred(calculation) && start !== 100) {
    await expect(line).toHaveAccessibleName(/en passant 100/)
  }
  await expect(page.getByRole('button', { name: 'Continuer' })).toBeInViewport({ ratio: 1 })
  await fitsScreen(page)
  return calculation
}

// Un petit téléphone.
test.use({ viewport: { width: 320, height: 568 } })

for (const course of COURSES) {
  for (const [size, random, largest] of [
    ['avec de grands nombres', 0.999, [course.largest]],
    ['avec de petits nombres', 0.1, []],
  ] as const) {
    test(`« ${course.title} » : du test de départ au bilan, ${size}`, async ({ page }) => {
      const { resultOf, pastHundred } = course
      await page.clock.install()
      await page.addInitScript((value) => {
        Math.random = () => value
      }, random)
      await page.goto('./')
      await page.getByRole('link', { name: course.world }).click()
      await page.getByRole('link', { name: course.title }).click()
      await expect(page.getByText('seulement les nombres finissant par 8 ou 9')).toBeVisible()
      await page.getByRole('link', { name: 'Décoller' }).click()

      for (let question = 1; question <= 4; question++) {
        await expect(page.getByText(`Question ${question} sur 4`)).toBeVisible()
        const calculation = await shown(page)
        await fitsScreen(page)
        await answer(page, resultOf(...calculation))
      }

      await expect(page.getByText('Comprendre, étape 1 sur 3')).toBeVisible()
      const continuer = page.getByRole('button', { name: 'Continuer' })
      const seen: [number, number][] = []
      // Deux tours des quatre paliers : un palier ne redonne pas aussitôt le même départ.
      for (let question = 1; question <= 8; question++) {
        seen.push(await jump(page, course, question === 1))
        if (question === 8) await page.clock.fastForward('02:00')
        await continuer.click()
      }
      expect(seen.filter(pastHundred).length).toBeGreaterThanOrEqual(2)
      for (const calculation of largest) {
        expect(seen.map(String)).toContain(calculation)
      }

      await expect(page.getByText('S’exercer, étape 2 sur 3')).toBeVisible()
      await fitsScreen(page)
      await answer(page, 1)
      await page.getByRole('button', { name: 'Montre-moi' }).click()
      await expect(
        page.getByRole('img', { name: /^Ligne.*puis on (retire|ajoute)/ }),
      ).toBeInViewport({ ratio: 1 })
      const refaire = page.getByRole('button', { name: 'Je le refais' })
      await expect(refaire).toBeInViewport({ ratio: 1 })
      await fitsScreen(page)
      await refaire.click()
      await expect(page.getByRole('button', { name: 'Je veux voir la ligne' })).toBeVisible()

      const suivant = page.getByRole('button', { name: 'Suivant' })
      const asked: [number, number][] = []
      for (let question = 1; question <= 8; question++) {
        const calculation = await shown(page)
        await fitsScreen(page)
        asked.push(calculation)
        const result = resultOf(...calculation)
        await answer(page, result)
        await expect(page.getByText(`Oui, c’est ${result}.`)).toBeVisible()
        if (question === 8) await page.clock.fastForward('05:00')
        await suivant.click()
      }
      expect(asked.filter(pastHundred)).not.toEqual([])

      await expect(page.getByRole('heading', { name: /Mission terminée|étoile/ })).toBeVisible()
      const tiers = page.getByRole('listitem').filter({ hasText: `${course.signs[0]} ` })
      await expect(tiers).toHaveCount(4)
      await page.getByRole('link', { name: 'Voir ma carte' }).click()
      await page.reload()
      await expect(page.locator('[data-star="warm"], [data-star="known"]')).toHaveCount(4)
    })
  }
}
