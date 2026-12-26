import { expect, test, type Page } from '@playwright/test'

async function answer(page: Page, value: number) {
  for (const digit of String(value)) {
    await page.getByRole('button', { name: digit, exact: true }).click()
  }
  await page.getByRole('button', { name: 'Valider' }).click()
}

test('une mission se joue jusqu’au bout et la progression est gardée', async ({ page }) => {
  await page.clock.install()
  await page.goto('./')
  await page.getByRole('link', { name: 'Décoller' }).click()

  const filled = await page.locator('.hold svg').count()
  await answer(page, 10 - filled)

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
})
