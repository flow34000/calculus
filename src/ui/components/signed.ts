/** Un saut tel qu'on l'écrit : « + 40 », « − 2 ». */
export const signed = (jump: number) => `${jump < 0 ? '−' : '+'} ${Math.abs(jump)}`
