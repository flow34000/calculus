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

describe('Comprendre en coupant les rangées', () => {
  it('coupe 7 rangées en 5 et le reste, puis tourne le rectangle entier', async () => {
    const step = show(multiplication(7, 8))
    expect(rectangle(step)).toEqual({ label: '7 rangées de 8 jetons', tokens: 56 })
    expect(step.text()).toContain('7 rangées de 8 jetons : on en coupe 5.')

    await press(step, 'Couper')
    expect(rectangle(step).label).toBe('5 rangées et 2 rangées de 8 jetons')
    // Le trait passe sous la cinquième rangée.
    const rows = step.findAll('.row')
    expect(rows.findIndex((row) => row.classes('row--below'))).toBe(5)
    expect(step.text()).toContain('5 rangées de 8, c’est 40.')
    expect(step.text()).toContain('2 rangées de 8, c’est 16.')
    expect(step.text()).toContain('7 × 8 = 40 + 16 = 56')

    await press(step, 'Tourner')
    expect(rectangle(step)).toEqual({ label: '8 rangées de 7 jetons', tokens: 56 })
    expect(step.findAll('.row--below')).toHaveLength(0)
    expect(step.text()).toContain('8 rangées de 7 : 8 × 7 = 56, comme 7 × 8.')

    await press(step, 'Continuer')
    expect(step.emitted('next')).toHaveLength(1)
  })

  it('coupe 3 rangées en 2 et 1', async () => {
    const step = show(multiplication(3, 8))
    await press(step, 'Couper')

    expect(rectangle(step).label).toBe('2 rangées et 1 rangée de 8 jetons')
    expect(step.text()).toContain('1 rangée de 8, c’est 8.')
    expect(step.text()).toContain('3 × 8 = 16 + 8 = 24')
  })

  it('coupe 4 rangées en deux moitiés', async () => {
    const step = show(multiplication(4, 8))
    await press(step, 'Couper')

    expect(rectangle(step).label).toBe('Deux moitiés de 2 rangées de 8 jetons')
    expect(step.text()).toContain('4 × 8 = 16 + 16 = 32')
  })

  it('met en rangées le plus petit nombre quel que soit le sens posé, et le dit', () => {
    const step = show(multiplication(8, 3))

    expect(step.find('.equation').text()).toBe('8 × 3')
    expect(step.text()).toContain('8 × 3, c’est pareil que 3 × 8 : on fait 3 rangées.')
    expect(rectangle(step).label).toBe('3 rangées de 8 jetons')
  })

  it('ne tourne pas 9 × 9', async () => {
    const step = show(multiplication(9, 9))

    await press(step, 'Couper')

    expect(rectangle(step)).toEqual({ label: '5 rangées et 4 rangées de 9 jetons', tokens: 81 })
    expect(buttons(step)).toEqual(['Continuer'])
  })
})
