import { expect, test } from '@playwright/test'

test('l’application s’ouvre, même hors connexion', async ({ page, context }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { name: 'Cap sur la Lune' })).toBeVisible()

  await page.evaluate(() => navigator.serviceWorker.ready)
  await context.setOffline(true)
  await page.reload()

  await expect(page.getByRole('heading', { name: 'Cap sur la Lune' })).toBeVisible()
})
