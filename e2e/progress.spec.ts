import { readFile } from 'node:fs/promises'
import { expect, test } from '@playwright/test'

test('exporter, réinitialiser puis importer la progression', async ({ page }) => {
  const lit = { streak: 3, successDays: ['a', 'b'], touched: true, lit: true }
  await page.goto('./')
  await page.evaluate((record) => {
    const progress = { version: 1, duration: 10, tested: true, records: { '9+2': record } }
    localStorage.setItem('calculus.progress', JSON.stringify(progress))
  }, lit)
  await page.reload()
  await page.getByRole('link', { name: 'Espace adulte' }).click()

  const downloading = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Exporter la progression' }).click()
  const download = await downloading
  expect(download.suggestedFilename()).toMatch(/^calculus-progression-\d{4}-\d{2}-\d{2}\.json$/)
  const file = await download.path()
  // La sauvegarde en version 1 posée plus haut ressort en version 2, sans perte.
  expect(JSON.parse(await readFile(file, 'utf8'))).toMatchObject({
    app: 'calculus',
    version: 2,
    duration: 10,
    testedCourses: ['addition'],
    records: { '9+2': lit },
  })

  await page.getByRole('button', { name: 'Réinitialiser' }).click()
  await page.getByRole('button', { name: 'Effacer' }).click()
  const moon = page.getByRole('link', { name: 'Cap sur la Lune' })
  await expect(moon).toContainText('0 étoile allumée sur 38')

  await page.getByRole('link', { name: 'Espace adulte' }).click()
  const choosing = page.waitForEvent('filechooser')
  await page.getByRole('button', { name: 'Importer une progression' }).click()
  await (await choosing).setFiles(file)
  await page.getByRole('button', { name: 'Remplacer' }).click()

  await expect(page.getByRole('status')).toHaveText('Progression importée')
  await page.reload()
  await expect(moon).toContainText('1 étoile allumée sur 38')
  await moon.click()
  await page.getByRole('link', { name: 'Compléter à 10' }).click()
  await expect(page.getByRole('button', { name: '10 minutes' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})
