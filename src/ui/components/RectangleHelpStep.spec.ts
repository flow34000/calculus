import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { multiplication } from '../../domain/calculation/Calculation'
import RectangleHelpStep from './RectangleHelpStep.vue'

describe('aide avec le rectangle', () => {
  it('montre le rectangle coupé et le résultat', () => {
    const help = mount(RectangleHelpStep, {
      props: { calculation: multiplication(5, 8), format: 'result' },
    })

    expect(help.find('[role="img"]').attributes('aria-label')).toBe(
      'Deux moitiés de 5 rangées de 8 jetons',
    )
    expect(help.find('.equation').text()).toBe('5 × 8')
    expect(help.text()).toContain('5 × 8 est la moitié de 80.')
    expect(help.text()).toContain('5 × 8 = 40')
    expect(help.text()).not.toContain('nombre caché')
  })

  it('reprend le calcul à trou tel qu’il a été posé, sans division', () => {
    const help = mount(RectangleHelpStep, {
      props: { calculation: multiplication(8, 5), format: 'missing' },
    })

    expect(help.find('.equation').text()).toBe('8 × ? = 40')
    expect(help.text()).toContain('on fait 5 rangées')
    expect(help.text()).toContain('8 × 5 = 40')
    expect(help.text()).toContain('Dans 8 × ? = 40, le nombre caché est 5.')
    expect(help.text()).not.toMatch(/[÷/:] ?\d/)
  })
})

describe('aide avec les rangées coupées', () => {
  it('montre les deux morceaux, leur somme et le résultat', () => {
    const help = mount(RectangleHelpStep, {
      props: { calculation: multiplication(8, 7), format: 'missing' },
    })

    expect(help.find('[role="img"]').attributes('aria-label')).toBe(
      '5 rangées et 2 rangées de 8 jetons',
    )
    expect(help.find('.equation').text()).toBe('8 × ? = 56')
    expect(help.text()).toContain('on fait 7 rangées')
    expect(help.text()).toContain('5 rangées de 8, c’est 40.')
    expect(help.text()).toContain('2 rangées de 8, c’est 16.')
    expect(help.find('.result').text()).toBe('8 × 7 = 40 + 16 = 56')
    expect(help.text()).toContain('Dans 8 × ? = 56, le nombre caché est 7.')
    expect(help.text()).not.toContain('moitié')
  })
})
