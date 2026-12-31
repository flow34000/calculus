import { addition } from '../calculation/Calculation'
import { overshoot } from '../calculation/overshoot'
import { between, drawNumber } from './drawNumber'
import { tier, type Tier } from './Star'

/** Un départ finissant par 0 ou 1 rendrait le calcul direct (ADR 0006). */
const STARTS = between(11, 99).filter((start) => start % 10 > 1)

/**
 * Le départ d'abord, puis un nombre à ajouter dont le grand saut reste sous 100, ou au contraire
 * arrive à 100 ou plus quand le palier passe 100.
 */
function addingTier(
  slug: string,
  name: string,
  added: readonly number[],
  pastHundred = false,
): Tier {
  const fitting = (start: number) =>
    added.filter((number) => overshoot(addition(start, number)).landing >= 100 === pastHundred)
  const starts = STARTS.filter((start) => fitting(start).length > 0)
  return tier(slug, name, (random, avoid) => {
    const start = drawNumber(starts, random, avoid)
    return addition(start, drawNumber(fitting(start), random))
  })
}

const EIGHT_OR_NINE = [8, 9]
const EIGHTEEN_TO_THIRTY_NINE = [18, 19, 28, 29, 38, 39]

export const ADD_EIGHT_OR_NINE = addingTier('ajout-8-9', '+ 8 ou 9', EIGHT_OR_NINE)
export const ADD_EIGHTEEN_TO_THIRTY_NINE = addingTier(
  'ajout-18-39',
  '+ 18 à 39',
  EIGHTEEN_TO_THIRTY_NINE,
)
export const ADD_EIGHT_OR_NINE_PAST_HUNDRED = addingTier(
  'ajout-8-9-passe-100',
  '+ 8 ou 9, en passant 100',
  EIGHT_OR_NINE,
  true,
)
export const ADD_EIGHTEEN_TO_THIRTY_NINE_PAST_HUNDRED = addingTier(
  'ajout-18-39-passe-100',
  '+ 18 à 39, en passant 100',
  EIGHTEEN_TO_THIRTY_NINE,
  true,
)
