import { mount, type VueWrapper } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { multiplication, type Calculation } from '../../domain/calculation/Calculation'
import SlideHelpStep from './SlideHelpStep.vue'
import SlideStep from './SlideStep.vue'

const show = (calculation: Calculation) => mount(SlideStep, { props: { calculation } })

/** Les colonnes du tableau, des milliers aux unités, et les chiffres qu'elles contiennent. */
const columns = (step: VueWrapper) => step.findAll('th').map((th) => th.text())
const digits = (step: VueWrapper) => step.findAll('td').map((td) => td.text())

async function press(step: VueWrapper, name: string) {
  const button = step
    .findAll('button')
    .find((b) => b.text() === name || b.attributes('aria-label') === name)
  if (!button) throw new Error(`Bouton introuvable : ${name}`)
  await button.trigger('click')
}

const buttons = (step: VueWrapper) =>
  step.findAll('button').map((b) => b.attributes('aria-label') ?? b.text())

const FREE = 'Place libre des unités : mettre un zéro'
const FREE_TENS = 'Place libre des dizaines : mettre un zéro'

describe('Comprendre avec le glisse-nombres', () => {
  it('fait glisser les chiffres d’un rang, puis placer le zéro', async () => {
    const step = show(multiplication(37, 10))
    expect(columns(step)).toEqual(['Milliers', 'Centaines', 'Dizaines', 'Unités'])
    expect(digits(step)).toEqual(['', '', '3', '7'])
    expect(buttons(step)).toEqual(['Glisser d’un rang'])

    await press(step, 'Glisser d’un rang')
    expect(digits(step)).toEqual(['', '3', '7', ''])
    expect(buttons(step)).toEqual([FREE])

    await press(step, FREE)
    expect(digits(step)).toEqual(['', '3', '7', '0'])
    expect(step.text()).toContain('37 × 10 = 370')

    await press(step, 'Continuer')
    expect(step.emitted('next')).toHaveLength(1)
  })

  it('tient un résultat à quatre chiffres, écrit avec l’espace des milliers', async () => {
    const step = show(multiplication(999, 10))

    await press(step, 'Glisser d’un rang')
    await press(step, FREE)

    expect(digits(step)).toEqual(['9', '9', '9', '0'])
    expect(step.text()).toContain('999 × 10 = 9\u00a0990')
  })

  it('fait glisser le nombre qui n’est pas 10, et le dit', () => {
    const step = show(multiplication(10, 37))

    expect(step.find('.equation').text()).toBe('10 × 37')
    expect(step.text()).toContain(
      '10 × 37, c’est pareil que 37 × 10 : on fait glisser les chiffres de 37.',
    )
    expect(digits(step)).toEqual(['', '', '3', '7'])
  })

  it('ne dit jamais qu’on ajoute un zéro', async () => {
    const step = show(multiplication(40, 10))
    const said = [step.text()]
    await press(step, 'Glisser d’un rang')
    said.push(step.text())
    await press(step, FREE)
    said.push(step.text())

    expect(said.join(' ')).not.toMatch(/ajout/i)
  })
})

describe('Comprendre × 100 avec le glisse-nombres', () => {
  it('fait glisser deux fois d’un rang, puis placer deux zéros', async () => {
    const step = show(multiplication(37, 100))
    expect(digits(step)).toEqual(['', '', '3', '7'])
    expect(step.text()).toContain('100 fois plus : 10 fois plus, puis encore 10 fois plus.')

    await press(step, 'Glisser d’un rang')
    expect(digits(step)).toEqual(['', '3', '7', ''])
    // Les zéros attendent que les chiffres aient fini de glisser.
    expect(buttons(step)).toEqual(['Glisser d’un rang'])
    expect(step.text()).toContain('Encore un rang pour 100 fois plus.')

    await press(step, 'Glisser d’un rang')
    expect(digits(step)).toEqual(['3', '7', '', ''])
    expect(buttons(step)).toEqual([FREE_TENS, FREE])
    expect(step.text()).toContain(
      'Touche les places des dizaines et des unités : elles sont vides.',
    )
    expect(step.text()).toContain('37 × 100 = ?')

    await press(step, FREE)
    expect(digits(step)).toEqual(['3', '7', '', '0'])
    expect(buttons(step)).toEqual([FREE_TENS])
    expect(step.text()).toContain('Touche la place des dizaines : elle est vide.')

    await press(step, FREE_TENS)
    expect(digits(step)).toEqual(['3', '7', '0', '0'])
    expect(step.text()).toContain('Chaque chiffre vaut 100 fois plus.')
    expect(step.text()).toContain('37 × 100 = 3\u00a0700')
    expect(buttons(step)).toEqual(['Continuer'])
  })

  it('tient le plus grand résultat dans ses quatre colonnes', async () => {
    const step = show(multiplication(99, 100))

    await press(step, 'Glisser d’un rang')
    await press(step, 'Glisser d’un rang')
    await press(step, FREE_TENS)
    await press(step, FREE)

    expect(digits(step)).toEqual(['9', '9', '0', '0'])
    expect(step.text()).toContain('99 × 100 = 9\u00a0900')
  })

  it('fait glisser le nombre qui n’est pas 100, et le dit', () => {
    const step = show(multiplication(100, 7))

    expect(step.text()).toContain(
      '100 × 7, c’est pareil que 7 × 100 : on fait glisser les chiffres de 7.',
    )
    expect(digits(step)).toEqual(['', '', '', '7'])
  })
})

describe('aide du glisse-nombres', () => {
  const help = (format: 'result' | 'missing', calculation = multiplication(37, 10)) =>
    mount(SlideHelpStep, { props: { calculation, format } })

  it('montre le tableau déjà glissé, sans rien à toucher avant de refaire', async () => {
    const step = help('result')

    expect(digits(step)).toEqual(['', '3', '7', '0'])
    expect(step.text()).toContain('37 × 10 = 370')
    expect(buttons(step)).toEqual(['Je le refais'])

    await press(step, 'Je le refais')
    expect(step.emitted('retry')).toHaveLength(1)
  })

  it('donne le nombre caché d’un calcul à trou', () => {
    const step = help('missing', multiplication(999, 10))

    expect(step.find('.equation').text()).toBe('999 × ? = 9\u00a0990')
    expect(step.text()).toContain('Dans 999 × ? = 9\u00a0990, le nombre caché est 10.')
  })

  it('montre pour × 100 le tableau glissé de deux rangs', () => {
    const step = help('missing', multiplication(37, 100))

    expect(digits(step)).toEqual(['3', '7', '0', '0'])
    expect(step.text()).toContain('Les chiffres de 37 ont glissé de deux rangs.')
    expect(step.text()).toContain('Dans 37 × ? = 3\u00a0700, le nombre caché est 100.')
    expect(buttons(step)).toEqual(['Je le refais'])
  })
})
