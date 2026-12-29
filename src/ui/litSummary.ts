/** « 2 étoiles allumées sur 20 ». */
export function litSummary(lit: number, total: number): string {
  return `${lit} ${lit > 1 ? 'étoiles allumées' : 'étoile allumée'} sur ${total}`
}
