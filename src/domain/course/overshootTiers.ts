import { addition } from '../calculation/Calculation'
import { overshoot } from '../calculation/overshoot'
import { between, drawNumber } from './drawNumber'
import { tier, type Tier } from './Star'

/** Un départ finissant par 0 ou 1 rendrait le calcul direct (ADR 0006). */
const STARTS = between(11, 99).filter((start) => start % 10 > 1)

/** Le départ d'abord, puis un nombre à ajouter dont le grand saut reste sous 100. */
function addingTier(slug: string, name: string, added: readonly number[]): Tier {
  const fitting = (start: number) =>
    added.filter((number) => overshoot(addition(start, number)).landing < 100)
  const starts = STARTS.filter((start) => fitting(start).length > 0)
  return tier(slug, name, (random, avoid) => {
    const start = drawNumber(starts, random, avoid)
    return addition(start, drawNumber(fitting(start), random))
  })
}

export const ADD_EIGHT_OR_NINE = addingTier('ajout-8-9', '+ 8 ou 9', [8, 9])
export const ADD_EIGHTEEN_TO_THIRTY_NINE = addingTier(
  'ajout-18-39',
  '+ 18 à 39',
  [18, 19, 28, 29, 38, 39],
)
