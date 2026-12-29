import { expect, test } from '@playwright/test'

test('l’application s’ouvre et se parcourt, même hors connexion', async ({ page, context }) => {
  const heading = page.getByRole('heading', { level: 1 })
  await page.goto('./')
  await expect(heading).toHaveText('Où partons-nous ?')

  await page.evaluate(() => navigator.serviceWorker.ready)
  await context.setOffline(true)
  await page.reload()

  await expect(heading).toHaveText('Où partons-nous ?')
  await page.getByRole('link', { name: 'Retour sur Terre' }).click()
  await page.getByRole('link', { name: 'Redescendre à 10' }).click()
  await expect(page.locator('[data-star]')).toHaveCount(20)
})
