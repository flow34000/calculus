import { describe, expect, it } from 'vite-plus/test'
import { addition, multiplication } from '../calculation/Calculation'
import { starId, starName, tier } from './Star'

describe('étoile', () => {
  it('ne donne à aucun palier la clé d’un calcul, même à nom égal', () => {
    const like = (slug: string) => tier(slug, slug, () => multiplication(1, 1))

    expect(starId(like('9+2'))).not.toBe(starId(addition(9, 2)))
    expect(starId(like('5×8'))).not.toBe(starId(multiplication(5, 8)))
  })

  it('garde aux calculs leurs clés de sauvegarde', () => {
    expect([addition(9, 2), multiplication(8, 5)].map(starId)).toEqual(['9+2', '5×8'])
  })

  it('nomme un palier par son nom et un calcul par son écriture', () => {
    const timesTen = tier('dix', 'Deux chiffres × 10', () => multiplication(37, 10))

    expect([timesTen, addition(8, 5)].map(starName)).toEqual(['Deux chiffres × 10', '8 + 5'])
  })
})
