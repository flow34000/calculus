import { mount, type VueWrapper } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { addition } from '../../domain/calculation/Calculation'
import LineHelpStep from './LineHelpStep.vue'
import LineStep from './LineStep.vue'

const show = (left: number, right: number) =>
  mount(LineStep, { props: { calculation: addition(left, right) } })

/** Ce que la ligne dit à qui ne la voit pas. */
const line = (step: VueWrapper) => step.find('svg[role="img"]').attributes('aria-label')
const buttons = (step: VueWrapper) => step.findAll('button').map((b) => b.text())

async function press(step: VueWrapper, name: string) {
  const button = step.findAll('button').find((b) => b.text() === name)
  if (!button) throw new Error(`Bouton introuvable : ${name}`)
  await button.trigger('click')
}

const START = 'Ligne : on part de 47.'
const JUMPED = 'Ligne : on part de 47, on ajoute 40 et on arrive à 87.'
const BACK = 'Ligne : on part de 47, on ajoute 40 et on arrive à 87, puis on retire 2 : 85.'

describe('Comprendre avec la ligne à sauts', () => {
  it('fait choisir le grand saut, puis le retour', async () => {
    const step = show(47, 38)
    expect(step.find('.equation').text()).toBe('47 + 38')
    expect(line(step)).toBe(START)
    expect(buttons(step)).toEqual(['+ 30', '+ 40', '+ 50'])

    await press(step, '+ 40')
    expect(line(step)).toBe(JUMPED)
    expect(buttons(step)).toEqual(['− 2', '− 1', '+ 2'])
    expect(step.text()).toContain('Tu as ajouté 40 au lieu de 38.')
    expect(step.text()).not.toContain('85')

    await press(step, '− 2')
    expect(line(step)).toBe(BACK)
    expect(step.text()).toContain('47 + 38 = 47 + 40 − 2')
    expect(buttons(step)).toEqual(['Continuer'])

    await press(step, 'Continuer')
    expect(step.emitted('next')).toHaveLength(1)
  })

  it.each([
    ['+ 30', '+ 30, c’est moins que + 38 : on veut aller un peu trop loin.'],
    ['+ 50', '+ 50, c’est beaucoup trop : prends la dizaine juste après 38.'],
  ])('fait recommencer le grand saut après %s', async (wrong, feedback) => {
    const step = show(47, 38)

    await press(step, wrong)

    expect(step.find('[aria-live]').text()).toBe(feedback)
    expect(line(step)).toBe(START)
    expect(buttons(step)).toEqual(['+ 30', '+ 40', '+ 50'])
  })

  it.each([
    ['+ 2', '+ 2 t’emmène encore plus loin : il faut revenir en arrière.'],
    ['− 1', 'Pas − 1. De 38 à 40, combien y a-t-il\u00a0? C’est ce que tu as ajouté en trop.'],
  ])('fait recommencer le retour après %s', async (wrong, feedback) => {
    const step = show(47, 38)
    await press(step, '+ 40')

    await press(step, wrong)

    expect(step.find('[aria-live]').text()).toBe(feedback)
    expect(line(step)).toBe(JUMPED)
    expect(buttons(step)).toEqual(['− 2', '− 1', '+ 2'])
  })
})

describe('la ligne à sauts et le passage de 100', () => {
  /** Les nombres écrits sous la ligne, de gauche à droite. */
  const numbers = (step: VueWrapper) =>
    step
      .findAll('.mark text, .hundred text')
      .toSorted((a, b) => Number(a.attributes('x')) - Number(b.attributes('x')))
      .map((text) => text.text())

  it('marque 100 quand le grand saut le franchit, sans le montrer avant', async () => {
    const step = show(95, 8)
    expect(numbers(step)).toEqual(['95'])

    await press(step, '+ 10')
    expect(numbers(step)).toEqual(['95', '100', '105'])
    expect(line(step)).toBe(
      'Ligne : on part de 95, on ajoute 10 et on arrive à 105 en passant 100.',
    )

    await press(step, '− 2')
    expect(numbers(step)).toEqual(['95', '100', '103', '105'])
    expect(line(step)).toBe(
      'Ligne : on part de 95, on ajoute 10 et on arrive à 105 en passant 100, puis on retire 2 : 103.',
    )
  })

  it('n’écrit 100 qu’une fois quand c’est le résultat, sans l’annoncer avant le retour', async () => {
    const step = show(92, 8)

    await press(step, '+ 10')
    expect(numbers(step)).toEqual(['92', '100', '102'])
    const crossing = step.find('.hundred text').attributes('x')

    await press(step, '− 2')
    expect(numbers(step)).toEqual(['92', '100', '102'])
    expect(step.find('.hundred').exists()).toBe(false)
    // Le repère n'était pas déjà à la place du résultat.
    expect(step.findAll('.mark text').at(-1)!.attributes('x')).not.toBe(crossing)
  })

  it('marque 100 au retour quand il repasse dessous', async () => {
    const step = show(61, 38)

    await press(step, '+ 40')
    await press(step, '− 2')

    expect(numbers(step)).toEqual(['61', '99', '100', '101'])
    expect(line(step)).toBe(
      'Ligne : on part de 61, on ajoute 40 et on arrive à 101 en passant 100, puis on retire 2 en repassant 100 : 99.',
    )
  })

  it.each([
    [47, 38],
    [89, 9],
  ])('ne marque pas 100 pour %i + %i', async (left, right) => {
    const step = show(left, right)

    await press(step, `+ ${Math.ceil(right / 10) * 10}`)

    expect(numbers(step)).not.toContain('100')
    expect(line(step)).not.toContain('passant')
  })
})

describe('aide de la ligne à sauts', () => {
  it('montre la ligne déjà tracée, sans rien à toucher avant de refaire', async () => {
    const step = mount(LineHelpStep, {
      props: { calculation: addition(47, 38), format: 'result' as const },
    })

    expect(line(step)).toBe(BACK)
    expect(step.text()).toContain('47 + 38 = 47 + 40 − 2')
    expect(step.text()).toContain('47 + 38 = 85')
    expect(buttons(step)).toEqual(['Je le refais'])

    await press(step, 'Je le refais')
    expect(step.emitted('retry')).toHaveLength(1)
  })
})
