import type { Overshoot } from '../../domain/calculation/overshoot'
import { signed } from './signed'

/** « 47 + 38 = 47 + 40 − 2 » */
export const overshootEquation = ({ start, added, jump, back }: Overshoot) =>
  `${start} ${signed(added)} = ${start} ${signed(jump)} ${signed(-back)}`
