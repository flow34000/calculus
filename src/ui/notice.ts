/** Un message laissé à la carte par l'écran qu'on vient de quitter, lu une seule fois. */
let pending: string | undefined

export function leaveNotice(message: string): void {
  pending = message
}

export function takeNotice(): string | undefined {
  const message = pending
  pending = undefined
  return message
}
