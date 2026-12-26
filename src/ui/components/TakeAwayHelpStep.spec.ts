import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { subtraction } from '../../domain/calculation/Calculation'
import TakeAwayHelpStep from './TakeAwayHelpStep.vue'

describe('aide de la soustraction', () => {
  const help = () => mount(TakeAwayHelpStep, { props: { calculation: subtraction(13, 5) } })

  it('passe par 10 puis montre l’addition liée', () => {
    const text = help().text()

    expect(text).toContain('5, c’est 3 et encore 2.')
    expect(text).toContain('10 − 2 = 8')
    expect(text).toContain('Et 5 + 8 = 13')
  })

  it('montre sur la fusée ce qu’on a retiré, dehors puis dedans', () => {
    const wrapper = help()

    expect(wrapper.find('[aria-label="3 jetons retirés dehors"]').exists()).toBe(true)
    expect(wrapper.find('.hold').attributes('aria-label')).toBe(
      'Fusée de 10 places : 8 jetons bleus et 2 jetons retirés',
    )
  })
})
