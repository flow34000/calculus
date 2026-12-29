import { mount, type VueWrapper } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { multiplication, type Calculation } from '../../domain/calculation/Calculation'
import RectangleStep from './RectangleStep.vue'

const show = (calculation: Calculation) => mount(RectangleStep, { props: { calculation } })

/** Ce que montre le rectangle, tel qu'il est décrit à un lecteur d'écran, et ses jetons. */
function rectangle(step: VueWrapper) {
  const drawing = step.find('[role="img"]')
  return { label: drawing.attributes('aria-label'), tokens: drawing.findAll('svg').length }
}

async function press(step: VueWrapper, name: string) {
  await step
    .findAll('button')
    .find((button) => button.text() === name)!
    .trigger('click')
}

const buttons = (step: VueWrapper) => step.findAll('button').map((button) => button.text())

describe('Comprendre avec le rectangle', () => {
  it('montre 10 rangées, les coupe en deux moitiés, puis tourne la moitié gardée', async () => {
    const step = show(multiplication(5, 8))
    expect(rectangle(step)).toEqual({ label: '10 rangées de 8 jetons', tokens: 80 })
    expect(step.text()).toContain('10 rangées de 8, c’est 80.')
    expect(buttons(step)).toEqual(['Couper'])

    expect(step.findAll('.row--below')).toHaveLength(0)

    await press(step, 'Couper')
    expect(rectangle(step).label).toBe('Deux moitiés de 5 rangées de 8 jetons')
    expect(step.findAll('.row--below')).toHaveLength(1)
    expect(step.text()).toContain('5 × 8 est la moitié de 80 : 40.')
    expect(buttons(step)).toEqual(['Tourner'])

    await press(step, 'Tourner')
    expect(rectangle(step)).toEqual({ label: '8 rangées de 5 jetons', tokens: 40 })
    // La moitié gardée n'a plus de trait de coupe.
    expect(step.findAll('.row--below')).toHaveLength(0)
    expect(step.text()).toContain('8 × 5 = 40')

    await press(step, 'Continuer')
    expect(step.emitted('next')).toHaveLength(1)
  })

  it('garde 5 rangées quand le calcul est posé dans l’autre sens, et le dit', async () => {
    const step = show(multiplication(8, 5))

    expect(step.find('.equation').text()).toBe('8 × 5')
    expect(step.text()).toContain('8 × 5, c’est pareil que 5 × 8 : on fait 5 rangées.')
    expect(rectangle(step).label).toBe('10 rangées de 8 jetons')
  })

  it('retire la phrase une fois le rectangle tourné, qui n’a plus 5 rangées', async () => {
    const step = show(multiplication(8, 5))

    await press(step, 'Couper')
    expect(step.text()).toContain('on fait 5 rangées')
    await press(step, 'Tourner')

    expect(step.text()).not.toContain('on fait 5 rangées')
  })

  it('ne dit rien quand le calcul commence par 5', () => {
    expect(show(multiplication(5, 8)).text()).not.toContain('c’est pareil')
  })

  it('ne tourne pas un carré', async () => {
    const step = show(multiplication(5, 5))

    await press(step, 'Couper')

    expect(step.text()).toContain('5 × 5 est la moitié de 50 : 25.')
    expect(buttons(step)).toEqual(['Continuer'])
  })
})
