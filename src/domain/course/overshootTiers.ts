import { addition, subtraction, type Calculation } from '../calculation/Calculation'
import { overshoot, type Overshoot } from '../calculation/overshoot'
import { between, drawNumber } from './drawNumber'
import { tier, type Tier } from './Star'

const EIGHT_OR_NINE = [8, 9]
const EIGHTEEN_TO_THIRTY_NINE = [18, 19, 28, 29, 38, 39]

/** Un départ finissant par 0 ou 1 rendrait l'ajout direct (ADR 0006). */
const ADDING_STARTS = between(11, 99).filter((start) => start % 10 > 1)
/** De même pour un retrait avec un départ finissant par 8 ou 9. Il va au-delà de 100 (ADR 0006). */
const REMOVING_STARTS = between(11, 138).filter((start) => start % 10 < 8)

/** Le départ d'abord, puis un des nombres avec lesquels `calculationOf` donne un calcul du palier. */
function overshootTier(
  slug: string,
  name: string,
  starts: readonly number[],
  calculationsFrom: (start: number) => readonly Calculation[],
): Tier {
  const fitting = new Map(
    starts
      .map((start) => [start, calculationsFrom(start)] as const)
      .filter(([, calculations]) => calculations.length > 0),
  )
  const fittingStarts = [...fitting.keys()]
  return tier(slug, name, (random, avoid) => {
    const calculations = fitting.get(drawNumber(fittingStarts, random, avoid))!
    return calculations[Math.floor(random() * calculations.length)]!
  })
}

/** Le grand saut reste sous 100, ou au contraire arrive à 100 ou plus quand le palier passe 100. */
function addingTier(
  slug: string,
  name: string,
  added: readonly number[],
  pastHundred = false,
): Tier {
  const fits = ({ landing }: Overshoot) => landing >= 100 === pastHundred
  return overshootTier(slug, name, ADDING_STARTS, (start) =>
    added.map((number) => addition(start, number)).filter((c) => fits(overshoot(c))),
  )
}

/**
 * Le départ reste sous 100, ou, quand le palier passe 100, part d'au moins 100 et son grand saut
 * arrive sous 100. Il dépasse toujours le nombre retiré.
 */
function removingTier(
  slug: string,
  name: string,
  removed: readonly number[],
  pastHundred = false,
): Tier {
  const fits = ({ start, landing }: Overshoot) =>
    pastHundred ? start >= 100 && landing < 100 : start < 100
  return overshootTier(slug, name, REMOVING_STARTS, (start) =>
    removed
      .filter((number) => number < start)
      .map((number) => subtraction(start, number))
      .filter((c) => fits(overshoot(c))),
  )
}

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

export const REMOVE_EIGHT_OR_NINE = removingTier('retrait-8-9', '− 8 ou 9', EIGHT_OR_NINE)
export const REMOVE_EIGHTEEN_TO_THIRTY_NINE = removingTier(
  'retrait-18-39',
  '− 18 à 39',
  EIGHTEEN_TO_THIRTY_NINE,
)
export const REMOVE_EIGHT_OR_NINE_PAST_HUNDRED = removingTier(
  'retrait-8-9-passe-100',
  '− 8 ou 9, en passant 100',
  EIGHT_OR_NINE,
  true,
)
export const REMOVE_EIGHTEEN_TO_THIRTY_NINE_PAST_HUNDRED = removingTier(
  'retrait-18-39-passe-100',
  '− 18 à 39, en passant 100',
  EIGHTEEN_TO_THIRTY_NINE,
  true,
)
