import { expect, test, type Page } from '@playwright/test'

/** Les touches du pavé, à ne pas confondre avec les nombres de la chasse aux dizaines. */
async function answer(page: Page, value: number) {
  for (const digit of String(value)) {
    await page.locator('.key', { hasText: digit }).click()
  }
  await page.getByRole('button', { name: 'Valider' }).click()
}

test('test de départ puis mission jusqu’au bout, progression gardée', async ({ page }) => {
  await page.clock.install()
  await page.goto('./')
  await page.getByRole('link', { name: 'Cap sur la Lune' }).click()
  await page.getByRole('link', { name: 'Compléter à 10' }).click()
  await page.getByRole('link', { name: 'Décoller' }).click()

  for (let question = 1; question <= 10; question++) {
    await expect(page.getByText(`Question ${question} sur 10`)).toBeVisible()
    await page.getByRole('button', { name: 'Je ne sais pas encore' }).click()
  }

  const numbers = (await page.locator('.number').allInnerTexts()).map(Number)
  const [first, second] = [
    [0, 1],
    [0, 2],
    [1, 2],
  ].find(([i, j]) => numbers[i!]! + numbers[j!]! === 10)!
  await page.locator('.number').nth(first!).click()
  await page.locator('.number').nth(second!).click()
  await answer(page, numbers[0]! + numbers[1]! + numbers[2]!)

  await page.clock.fastForward('01:00')
  await page.getByRole('button', { name: 'Continuer' }).click()
  const token = page.getByRole('button', { name: 'Mettre un jeton orange dans la fusée' }).last()
  while (!(await page.getByRole('button', { name: 'Continuer' }).isVisible())) await token.click()

  await page.clock.fastForward('02:00')
  await page.getByRole('button', { name: 'Continuer' }).click()
  const [, left, right] = /(\d) \+ (\d)/.exec(await page.locator('.equation').innerText())!
  await answer(page, Number(left) + Number(right))

  await page.clock.fastForward('02:00')
  await page.getByRole('button', { name: 'Suivant' }).click()
  await expect(page.getByRole('heading', { name: 'Mission terminée' })).toBeVisible()

  await page.getByRole('link', { name: 'Voir ma carte' }).click()
  await page.reload()
  await expect(page.locator('[data-star="warm"]')).toHaveCount(1)

  // La mission terminée ne reste pas dans l'historique : retour au monde, puis à l'accueil.
  const heading = page.getByRole('heading', { level: 1 })
  await page.goBack()
  await expect(heading).toHaveText('Cap sur la Lune')
  await page.goBack()
  await expect(heading).toHaveText('Où partons-nous ?')
})
