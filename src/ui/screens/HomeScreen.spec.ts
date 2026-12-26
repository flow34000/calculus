import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vite-plus/test'
import HomeScreen from './HomeScreen.vue'

describe('HomeScreen', () => {
  it('annonce la première séance', () => {
    expect(mount(HomeScreen).text()).toContain('Ta première séance arrive bientôt.')
  })
})
