import { expect, test, type Page } from '@playwright/test'

async function answer(page: Page, value: number) {
  for (const digit of String(value)) {
    await page.locator('.key', { hasText: digit }).click()
  }
  await page.getByRole('button', { name: 'Valider' }).click()
}

/** Les deux facteurs du calcul affiché, dans le sens où il est posé. */
async function shownFactors(page: Page): Promise<[number, number]> {
  const [, left, right] = /(\d) × (\d)/.exec(await page.locator('.equation').innerText())!
  return [Number(left), Number(right)]
}

// Un petit téléphone.
test.use({ viewport: { width: 320, height: 568 } })

test('« Le 5 » : du test de départ au bilan, sur un petit téléphone', async ({ page }) => {
  await page.clock.install()
  await page.goto('./')
  await page.getByRole('link', { name: 'Cap sur Mars' }).click()
  await page.getByRole('link', { name: 'Le 5' }).click()
  await page.getByRole('link', { name: 'Décoller' }).click()

  for (let question = 1; question <= 7; question++) {
    await expect(page.getByText(`Question ${question} sur 7`)).toBeVisible()
    const [left, right] = await shownFactors(page)
    await answer(page, left * right)
  }

  await expect(page.getByText('Comprendre, étape 1 sur 3')).toBeVisible()
  // Les 10 rangées, le calcul et le bouton tiennent à l'écran sans défiler.
  const rectangle = page.getByRole('img', { name: /^10 rangées de \d jetons$/ })
  await expect(rectangle).toBeInViewport({ ratio: 1 })
  const couper = page.getByRole('button', { name: 'Couper' })
  await expect(couper).toBeInViewport({ ratio: 1 })
  await couper.click()
  await expect(page.getByRole('img', { name: /^Deux moitiés de 5 rangées/ })).toBeVisible()
  // « 5 × 5 » ne se tourne pas.
  const tourner = page.getByRole('button', { name: 'Tourner' })
  if (await tourner.isVisible()) await tourner.click()

  await page.clock.fastForward('02:00')
  await page.getByRole('button', { name: 'Continuer' }).click()
  await expect(page.getByText('S’exercer, étape 2 sur 3')).toBeVisible()
  const [left, right] = await shownFactors(page)
  await page.getByRole('button', { name: 'Je veux voir le rectangle' }).click()
  await page.getByRole('button', { name: 'Je le refais' }).click()
  await answer(page, left * right)

  await page.clock.fastForward('03:00')
  await page.getByRole('button', { name: 'Suivant' }).click()
  await expect(page.getByRole('heading', { name: 'Mission terminée' })).toBeVisible()

  await page.getByRole('link', { name: 'Voir ma carte' }).click()
  await page.reload()
  await expect(page.locator('[data-star="warm"]')).toHaveCount(7)
})
