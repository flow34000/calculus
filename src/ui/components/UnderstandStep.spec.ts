import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import { addition } from '../../domain/calculation/Calculation'
import UnderstandStep from './UnderstandStep.vue'

describe('Comprendre', () => {
  it('garde le calcul tel qu’il est posé et explique qu’on part du plus grand', () => {
    const text = mount(UnderstandStep, { props: { calculation: addition(2, 9) } }).text()

    expect(text).toContain('2 + 9, c’est pareil que 9 + 2 : on part du plus grand.')
    expect(text).toContain('2 + 9 = ?')
  })
})
