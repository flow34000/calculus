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

/** Le nombre que le calcul affiché fait glisser : le facteur qui n'est pas 10. */
async function slid(page: Page): Promise<number> {
  const [left, right] = (await page.locator('.equation').innerText()).match(/\d+/g)!.map(Number)
  return left === 10 ? right! : left!
}

const written = (value: number) => String(value).replace(/(\d)(\d{3})$/, '$1\u00a0$2')

/** Rien ne dépasse de l'écran, ni en hauteur ni en largeur. */
async function fitsScreen(page: Page) {
  const overflow = await page.evaluate(() => {
    const { scrollWidth, scrollHeight, clientWidth, clientHeight } = document.documentElement
    return [scrollWidth - clientWidth, scrollHeight - clientHeight]
  })
  expect(overflow).toEqual([0, 0])
}

// Un petit téléphone.
test.use({ viewport: { width: 320, height: 568 } })

for (const [sense, random] of [
  ['posé « n × 10 »', 0.999],
  ['posé « 10 × n »', 0.2],
] as const) {
  test(`« × 10 » : du test de départ au bilan, sur un petit téléphone, ${sense}`, async ({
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

    for (let question = 1; question <= 2; question++) {
      await expect(page.getByText(`Question ${question} sur 2`)).toBeVisible()
      const result = (await slid(page)) * 10
      await type(page, result)
      await expect(page.locator('output')).toHaveText(written(result))
      await fitsScreen(page)
      await page.getByRole('button', { name: 'Valider' }).click()
    }

    await expect(page.getByText('Comprendre, étape 1 sur 3')).toBeVisible()
    const glisser = page.getByRole('button', { name: 'Glisser d’un rang' })
    await expect(glisser).toBeInViewport({ ratio: 1 })
    await fitsScreen(page)
    await glisser.click()
    const place = page.getByRole('button', { name: 'Place libre des unités : mettre un zéro' })
    await expect(place).toBeInViewport({ ratio: 1 })
    await fitsScreen(page)
    await place.click()
    await expect(page.getByRole('table')).toBeInViewport({ ratio: 1 })
    const continuer = page.getByRole('button', { name: 'Continuer' })
    await expect(continuer).toBeInViewport({ ratio: 1 })
    await fitsScreen(page)

    await page.clock.fastForward('01:00')
    await continuer.click()
    await expect(page.getByText('S’exercer, étape 2 sur 3')).toBeVisible()
    await page.getByRole('button', { name: 'Je veux voir le tableau' }).click()
    await expect(page.getByRole('button', { name: 'Je le refais' })).toBeInViewport({ ratio: 1 })
    await fitsScreen(page)
    await page.getByRole('button', { name: 'Je le refais' }).click()
    await answer(page, (await slid(page)) * 10)
    await page.getByRole('button', { name: 'Suivant' }).click()

    // La deuxième question : l'autre palier, résultat à trouver.
    await answer(page, (await slid(page)) * 10)
    await page.getByRole('button', { name: 'Suivant' }).click()

    // La troisième se pose à trou, et son aide est la plus longue.
    await expect(page.getByRole('heading', { name: 'Quel est le nombre caché ?' })).toBeVisible()
    await fitsScreen(page)
    await answer(page, 1)
    await expect(page.getByRole('button', { name: 'Montre-moi' })).toBeInViewport({ ratio: 1 })
    await fitsScreen(page)
    await page.getByRole('button', { name: 'Montre-moi' }).click()
    await expect(page.getByText('le nombre caché est 10')).toBeInViewport({ ratio: 1 })
    await expect(page.getByRole('button', { name: 'Je le refais' })).toBeInViewport({ ratio: 1 })
    await fitsScreen(page)
    await page.getByRole('button', { name: 'Je le refais' }).click()
    await answer(page, 10)
    await page.clock.fastForward('05:00')
    await page.getByRole('button', { name: 'Suivant' }).click()

    await expect(page.getByRole('heading', { name: 'Mission terminée' })).toBeVisible()
    await expect(page.getByRole('listitem').filter({ hasText: 'chiffres × 10' })).toHaveCount(2)
    await page.getByRole('link', { name: 'Voir ma carte' }).click()
    await page.reload()
    await expect(page.locator('[data-star="warm"]')).toHaveCount(2)
  })
}
