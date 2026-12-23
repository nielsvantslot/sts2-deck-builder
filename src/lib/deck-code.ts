import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string'

export interface DeckCodeEntry {
  title: string
  count: number
}

export interface EncodedDeck {
  entries: DeckCodeEntry[]
  name?: string
}

/**
 * Encode a deck into a compact URL-safe string.
 * Named decks: { entries: [[title, count], ...], name } → JSON → lz-string compressed.
 * Unnamed decks: [[title, count], ...] → JSON → lz-string compressed.
 */
export function encodeDeck(entries: DeckCodeEntry[], name?: string): string {
  if (entries.length === 0) return ''
  const compact = entries.map(({ title, count }) => [title, count])
  const trimmed = name?.trim()
  return compressToEncodedURIComponent(
    JSON.stringify(trimmed ? { entries: compact, name: trimmed } : compact),
  )
}

function parseEntries(items: unknown[]): DeckCodeEntry[] | null {
  const entries: DeckCodeEntry[] = []
  for (const item of items) {
    if (!Array.isArray(item) || item.length !== 2) return null
    const [title, count] = item as unknown[]
    if (typeof title !== 'string' || typeof count !== 'number' || count < 1) return null
    entries.push({ title, count })
  }
  return entries
}

/** Decode a deck string (either format). Returns null if the string is invalid. */
export function decodeDeck(code: string): EncodedDeck | null {
  if (!code) return null
  try {
    const json = decompressFromEncodedURIComponent(code)
    if (!json) return null
    const parsed: unknown = JSON.parse(json)

    if (Array.isArray(parsed)) {
      const entries = parseEntries(parsed)
      return entries && { entries }
    }
    if (typeof parsed === 'object' && parsed !== null && 'entries' in parsed) {
      if (!Array.isArray(parsed.entries)) return null
      const entries = parseEntries(parsed.entries)
      const name = 'name' in parsed && typeof parsed.name === 'string' ? parsed.name : undefined
      return entries && { entries, name }
    }
    return null
  } catch {
    return null
  }
}
