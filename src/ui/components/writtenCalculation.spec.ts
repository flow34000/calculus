import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { subtraction } from '../../domain/calculation/Calculation'
import MissionDone from './MissionDone.vue'
import PlacementStep from './PlacementStep.vue'
import PractiseStep from './PractiseStep.vue'

/** La soustraction sert de témoin : les écrans communs écrivent le signe du calcul posé. */
const calculation = subtraction(13, 5)
const text = (wrapper: { text(): string }) => wrapper.text().replace(/\s/g, '')

describe('écriture des calculs', () => {
  it('au test de départ', () => {
    const step = {
      kind: 'placement',
      strategy: 'makeTen',
      calculation,
      rank: 1,
      total: 10,
    } as const

    expect(text(mount(PlacementStep, { props: { step } }))).toContain('13−5=?')
  })

  it('en s’exerçant', () => {
    const step = {
      kind: 'practise',
      calculation,
      strategy: 'downToTen',
      format: 'result',
      status: 'answering',
      helped: false,
    } as const

    expect(text(mount(PractiseStep, { props: { step } }))).toContain('13−5=?')
  })

  it('au bilan, pour les étoiles allumées comme pour les calculs qui chauffent', () => {
    const done = text(
      mount(MissionDone, {
        props: { lit: [calculation], warm: [subtraction(12, 3)], map: '/' },
        global: { stubs: ['RouterLink'] },
      }),
    )

    expect(done).toContain('13−5=8')
    expect(done).toContain('12−3')
  })
})
