import { describe, expect, it } from 'vite-plus/test'
import { addition } from '../calculation/Calculation'
import { overshoot } from '../calculation/overshoot'
import { jumpChoices } from './jumpChoices'

const choicesFor = (added: number) => jumpChoices(overshoot(addition(47, added)))

describe('choix de la ligne à sauts', () => {
  it.each([
    { added: 9, jumps: [10, 20, 30] },
    { added: 19, jumps: [10, 20, 30] },
    { added: 28, jumps: [20, 30, 40] },
    { added: 38, jumps: [30, 40, 50] },
  ])('+ $added : le grand saut parmi trois dizaines, sans « + 0 »', ({ added, jumps }) => {
    expect(choicesFor(added).jump).toEqual(jumps)
  })

  it.each([
    { added: 38, back: [-2, -1, 2] },
    { added: 39, back: [-2, -1, 1] },
    { added: 8, back: [-2, -1, 2] },
  ])('+ $added : le retour, le même dans l’autre sens ou l’autre taille', ({ added, back }) => {
    expect(choicesFor(added).back).toEqual(back)
  })
})
