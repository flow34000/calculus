/** « 1 rangée », « 2 rangées ». */
export function rowsLabel(count: number): string {
  return count > 1 ? `${count} rangées` : `${count} rangée`
}
