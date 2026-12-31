import type { Overshoot } from '../../domain/calculation/overshoot'
import { signed } from './signed'

/** « 47 + 38 = 47 + 40 − 2 », « 63 − 29 = 63 − 30 + 1 » */
export const overshootEquation = ({ start, amount, jump, back }: Overshoot) =>
  `${start} ${signed(amount)} = ${start} ${signed(jump)} ${signed(back)}`
