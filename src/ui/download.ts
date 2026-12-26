export function downloadFile(name: string, content: string, type: string): void {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  // Libérée plus tard : certains navigateurs lisent le fichier après le clic.
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
