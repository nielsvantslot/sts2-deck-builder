const normalize = (text: string) =>
  text
    .toLowerCase()
    .replace(/['\u2019.]/g, '')
    .replace(/-/g, ' ')
    .trim()

/**
 * Find names by the first letters of any word. Names that start with the query come first, then
 * the ones in `preferred`, then alphabetically.
 */
export function quickSearch(
  names: string[],
  query: string,
  preferred: ReadonlySet<string> = new Set(),
  limit = 5,
): string[] {
  const q = normalize(query)
  if (!q) return []
  return names
    .map((name) => ({ name, text: normalize(name) }))
    .filter(({ text }) => ` ${text}`.includes(` ${q}`))
    .sort(
      (a, b) =>
        Number(b.text.startsWith(q)) - Number(a.text.startsWith(q)) ||
        Number(preferred.has(b.name)) - Number(preferred.has(a.name)) ||
        a.name.localeCompare(b.name),
    )
    .slice(0, limit)
    .map(({ name }) => name)
}
