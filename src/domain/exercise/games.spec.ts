import { describe, expect, it } from 'vite-plus/test'
import { addition } from '../calculation/Calculation'
import { splitChoices } from './splitChoices'
import { tenHunt } from './tenHunt'

/** Hasard reproductible. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

describe('chasse aux dizaines', () => {
  it('cache une seule paire qui fait 10 parmi trois nombres', () => {
    const random = seeded(7)
    for (let game = 0; game < 200; game++) {
      const [a, b, c] = tenHunt(random)
      const pairs = [a + b, a + c, b + c].filter((sum) => sum === 10)
      expect(pairs).toHaveLength(1)
    }
  })
})

describe('découpe maligne', () => {
  it('propose trois découpes du petit nombre, dont celle qui complète à 10', () => {
    const choices = splitChoices(addition(8, 5), 'makeTen', () => 0.5)!
    expect(choices).toHaveLength(3)
    expect(new Set(choices).size).toBe(3)
    expect(choices).toContain(2)
    expect(choices.every((first) => first >= 1 && first <= 4)).toBe(true)
  })

  it('ne se joue pas quand le choix serait évident', () => {
    expect(splitChoices(addition(9, 3), 'makeTen', () => 0.5)).toBeUndefined()
  })
})
