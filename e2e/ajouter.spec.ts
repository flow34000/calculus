import { expect, test, type Page } from '@playwright/test'

async function answer(page: Page, value: number) {
  for (const digit of String(value)) {
    await page.locator('.key', { hasText: digit }).click()
  }
  await page.getByRole('button', { name: 'Valider' }).click()
}

/** Les deux nombres de l'addition affichée. */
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

/** Le grand saut de l'addition affichée arrive-t-il à 100 ou plus ? */
const pastHundred = ([start, added]: [number, number]) => start + Math.ceil(added / 10) * 10 >= 100

/** Choisit les deux sauts, avec une erreur à chacun quand `mistakes` le demande. */
async function jump(page: Page, mistakes: boolean) {
  const calculation = await shown(page)
  const [, added] = calculation
  const ten = Math.ceil(added / 10) * 10
  const line = page.getByRole('img', { name: /^Ligne/ })
  await expect(line).toBeInViewport({ ratio: 1 })
  await fitsScreen(page)
  if (mistakes) {
    // Un grand saut voisin du bon.
    await choose(page, `+ ${ten === 10 ? 20 : ten - 10}`)
  }
  await choose(page, `+ ${ten}`)
  if (mistakes) {
    // Dans l'autre sens, puis de l'autre taille : son retour est le plus long.
    await choose(page, `+ ${ten - added}`)
    await choose(page, `− ${3 - (ten - added)}`)
  }
  await choose(page, `− ${ten - added}`)
  await expect(line).toBeInViewport({ ratio: 1 })
  if (pastHundred(calculation)) await expect(line).toHaveAccessibleName(/en passant 100/)
  await expect(page.getByRole('button', { name: 'Continuer' })).toBeInViewport({ ratio: 1 })
  await fitsScreen(page)
  return calculation
}

// Un petit téléphone.
test.use({ viewport: { width: 320, height: 568 } })

for (const [size, random, largest] of [
  // 99 + 39 = 138 : le plus grand calcul du parcours.
  ['avec de grands nombres', 0.999, ['99+39']],
  ['avec de petits nombres', 0.1, []],
] as const) {
  test(`« Ajouter 9, 19, 29… » : du test de départ au bilan, ${size}`, async ({ page }) => {
    await page.clock.install()
    await page.addInitScript((value) => {
      Math.random = () => value
    }, random)
    await page.goto('./')
    await page.getByRole('link', { name: 'Cap sur la Lune' }).click()
    await page.getByRole('link', { name: 'Ajouter 9, 19, 29…' }).click()
    await expect(page.getByText('seulement les nombres finissant par 8 ou 9')).toBeVisible()
    await page.getByRole('link', { name: 'Décoller' }).click()

    for (let question = 1; question <= 4; question++) {
      await expect(page.getByText(`Question ${question} sur 4`)).toBeVisible()
      const [start, added] = await shown(page)
      await fitsScreen(page)
      await answer(page, start + added)
    }

    await expect(page.getByText('Comprendre, étape 1 sur 3')).toBeVisible()
    const continuer = page.getByRole('button', { name: 'Continuer' })
    const seen: [number, number][] = []
    // Deux tours des quatre paliers : un palier ne redonne pas aussitôt le même départ.
    for (let question = 1; question <= 8; question++) {
      seen.push(await jump(page, question === 1))
      if (question === 8) await page.clock.fastForward('02:00')
      await continuer.click()
    }
    expect(seen.filter(pastHundred).length).toBeGreaterThanOrEqual(2)
    for (const calculation of largest) {
      expect(seen.map((numbers) => numbers.join('+'))).toContain(calculation)
    }

    await expect(page.getByText('S’exercer, étape 2 sur 3')).toBeVisible()
    await fitsScreen(page)
    await answer(page, 1)
    await page.getByRole('button', { name: 'Montre-moi' }).click()
    await expect(page.getByRole('img', { name: /^Ligne.*puis on retire/ })).toBeInViewport({
      ratio: 1,
    })
    const refaire = page.getByRole('button', { name: 'Je le refais' })
    await expect(refaire).toBeInViewport({ ratio: 1 })
    await fitsScreen(page)
    await refaire.click()
    await expect(page.getByRole('button', { name: 'Je veux voir la ligne' })).toBeVisible()

    const suivant = page.getByRole('button', { name: 'Suivant' })
    const results: number[] = []
    for (let question = 1; question <= 8; question++) {
      const [start, added] = await shown(page)
      await fitsScreen(page)
      results.push(start + added)
      await answer(page, start + added)
      await expect(page.getByText(`Oui, c’est ${start + added}.`)).toBeVisible()
      if (question === 8) await page.clock.fastForward('05:00')
      await suivant.click()
    }
    expect(results.filter((result) => result >= 100)).not.toEqual([])

    await expect(page.getByRole('heading', { name: /Mission terminée|étoile/ })).toBeVisible()
    await expect(page.getByRole('listitem').filter({ hasText: /^\+ / })).toHaveCount(4)
    await page.getByRole('link', { name: 'Voir ma carte' }).click()
    await page.reload()
    await expect(page.locator('[data-star="warm"], [data-star="known"]')).toHaveCount(4)
  })
}
