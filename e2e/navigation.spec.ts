import { expect, test } from '@playwright/test'

test('« Reprendre », puis les retours d’Android et de l’écran remontent d’un niveau', async ({
  page,
}) => {
  const heading = page.getByRole('heading', { level: 1 })
  const resume = page.getByRole('link', { name: 'Reprendre : Trouver ce qui manque' })
  await page.goto('./')
  await expect(resume).toBeHidden()

  await page.getByRole('link', { name: 'Retour sur Terre' }).click()
  await page.getByRole('link', { name: 'Trouver ce qui manque' }).click()
  await page.getByRole('link', { name: 'Décoller' }).click()
  // Le retour d'Android pendant la mission ramène à la carte.
  await expect(page.getByText('Question 1 sur 10')).toBeVisible()
  await page.goBack()
  await expect(heading).toHaveText('Trouver ce qui manque')

  // Les boutons de retour de l'écran ne laissent rien derrière eux dans l'historique.
  await page.getByRole('link', { name: 'Revenir aux parcours' }).click()
  await page.getByRole('link', { name: 'Revenir à l’accueil' }).click()
  await expect(heading).toHaveText('Où partons-nous ?')

  await resume.click()
  await expect(heading).toHaveText('Trouver ce qui manque')
  await page.goBack()
  await expect(heading).toHaveText('Retour sur Terre')
  await page.goBack()
  await expect(heading).toHaveText('Où partons-nous ?')

  await page.getByRole('link', { name: 'Espace adulte' }).click()
  await page.getByRole('link', { name: 'Revenir à l’accueil' }).click()
  await expect(heading).toHaveText('Où partons-nous ?')
})
