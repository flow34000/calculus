import { expect, test, type Page } from '@playwright/test'

/** Tape un nombre au pavé, sans le valider. */
async function type(page: Page, value: number) {
  for (const digit of String(value)) {
    await page.locator('.key', { hasText: digit }).click()
  }
}

async function answer(page: Page, value: number) {
  await type(page, value)
  await page.getByRole('button', { name: 'Valider' }).click()
}

const written = (value: number) => String(value).replace(/(\d)(\d{3})$/, '$1\u00a0$2')

/** Les nombres du calcul affiché, l'espace des milliers retirée. */
async function shownNumbers(page: Page): Promise<number[]> {
  const equation = await page.locator('.equation').innerText()
  return equation
    .replace(/(\d)\s(\d{3})/g, '$1$2')
    .match(/\d+/g)!
    .map(Number)
}

/** Le résultat du calcul affiché, qui n'est pas à trou. */
async function product(page: Page): Promise<number> {
  const [left, right] = await shownNumbers(page)
  return left! * right!
}

/** Rien ne dépasse de l'écran, ni en hauteur ni en largeur. */
async function fitsScreen(page: Page) {
  const overflow = await page.evaluate(() => {
    const { scrollWidth, scrollHeight, clientWidth, clientHeight } = document.documentElement
    return [scrollWidth - clientWidth, scrollHeight - clientHeight]
  })
  expect(overflow).toEqual([0, 0])
}

/** Fait glisser le nombre affiché et place ses zéros, en vérifiant que tout tient à l'écran. */
async function slide(page: Page) {
  const table = page.getByRole('table')
  await expect(table).toBeInViewport({ ratio: 1 })
  const glisser = page.getByRole('button', { name: 'Glisser d’un rang' })
  while (await glisser.isVisible()) {
    await expect(glisser).toBeInViewport({ ratio: 1 })
    await fitsScreen(page)
    await glisser.click()
  }
  const places = page.getByRole('button', { name: /^Place libre/ })
  while ((await places.count()) > 0) {
    await expect(places.first()).toBeInViewport({ ratio: 1 })
    await fitsScreen(page)
    await places.first().click()
  }
  await expect(table).toBeInViewport({ ratio: 1 })
  await expect(page.getByRole('button', { name: 'Continuer' })).toBeInViewport({ ratio: 1 })
  await fitsScreen(page)
}

// Un petit téléphone.
test.use({ viewport: { width: 320, height: 568 } })

for (const [sense, random, largest] of [
  ['posé « n × 100 », avec les plus grands nombres', 0.999, [9990, 9900]],
  ['posé « 100 × n »', 0.2, []],
] as const) {
  test(`« × 10 et × 100 » : du test de départ au bilan, sur un petit téléphone, ${sense}`, async ({
    page,
  }) => {
    await page.clock.install()
    // Le hasard fixe le sens posé, et tire ici de grands ou de petits nombres.
    await page.addInitScript((value) => {
      Math.random = () => value
    }, random)
    await page.goto('./')
    await page.getByRole('link', { name: 'Cap sur Mars' }).click()
    await page.getByRole('link', { name: '× 10 et × 100' }).click()
    await page.getByRole('link', { name: 'Décoller' }).click()

    for (let question = 1; question <= 4; question++) {
      await expect(page.getByText(`Question ${question} sur 4`)).toBeVisible()
      const result = await product(page)
      await type(page, result)
      await expect(page.locator('output')).toHaveText(written(result))
      await fitsScreen(page)
      await page.getByRole('button', { name: 'Valider' }).click()
    }

    await expect(page.getByText('Comprendre, étape 1 sur 3')).toBeVisible()
    const continuer = page.getByRole('button', { name: 'Continuer' })
    const slid: number[] = []
    // Deux tours des quatre paliers : un palier ne redonne pas aussitôt son plus grand nombre.
    for (let question = 1; question <= 9; question++) {
      slid.push(await product(page))
      await slide(page)
      if (question < 9) await continuer.click()
    }
    for (const result of largest) expect(slid).toContain(result)

    await page.clock.fastForward('01:00')
    await continuer.click()
    await expect(page.getByText('S’exercer, étape 2 sur 3')).toBeVisible()

    const refaire = page.getByRole('button', { name: 'Je le refais' })
    const suivant = page.getByRole('button', { name: 'Suivant' })
    const hidden: number[] = []
    // Quatre résultats à trouver, puis un calcul à trou par palier.
    for (let question = 1; question <= 8; question++) {
      await fitsScreen(page)
      const missing = await page
        .getByRole('heading', { name: 'Quel est le nombre caché ?' })
        .isVisible()
      if (missing) {
        const [known, total] = await shownNumbers(page)
        const by = total! / known!
        hidden.push(by)
        await answer(page, 1)
        await expect(page.getByRole('button', { name: 'Montre-moi' })).toBeInViewport({ ratio: 1 })
        await fitsScreen(page)
        await page.getByRole('button', { name: 'Montre-moi' }).click()
        await expect(page.getByText(`le nombre caché est ${by}.`)).toBeInViewport({ ratio: 1 })
        await expect(page.getByRole('table')).toBeInViewport({ ratio: 1 })
        await expect(refaire).toBeInViewport({ ratio: 1 })
        await fitsScreen(page)
        await refaire.click()
        await answer(page, by)
      } else if (question === 1) {
        await page.getByRole('button', { name: 'Je veux voir le tableau' }).click()
        await expect(refaire).toBeInViewport({ ratio: 1 })
        await fitsScreen(page)
        await refaire.click()
        await answer(page, await product(page))
      } else {
        await answer(page, await product(page))
      }
      if (question === 8) await page.clock.fastForward('05:00')
      await suivant.click()
    }
    expect(hidden.toSorted((a, b) => a - b)).toEqual([10, 10, 100, 100])

    await expect(page.getByRole('heading', { name: 'Mission terminée' })).toBeVisible()
    await expect(page.getByRole('listitem').filter({ hasText: /× 100?$/ })).toHaveCount(4)
    await page.getByRole('link', { name: 'Voir ma carte' }).click()
    await page.reload()
    await expect(page.locator('[data-star="warm"]')).toHaveCount(4)
  })
}
