/** Truncate at a word boundary near `max` chars, falling back to a hard cut if no good boundary exists. */
export function truncate(text: string, max: number): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  const lastSpace = cut.lastIndexOf(' ')
  return `${cut.slice(0, lastSpace > 40 ? lastSpace : max)}...`
}
