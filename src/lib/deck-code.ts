import { type Plan, packPlan, unpackPlan } from '@/lib/plan'
import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string'

export interface DeckCodeEntry {
  title: string
  count: number
}

export interface EncodedDeck {
  entries: DeckCodeEntry[]
  name?: string
  /** Relic names. Missing in codes made before relics existed. */
  relics?: string[]
  plan?: Plan
}

/**
 * Encode a deck into a compact URL-safe string.
 * With a name, relics or plan: { entries: [[title, count], ...], name?, relics?, plan? }.
 * Otherwise just [[title, count], ...]. Either way: JSON → lz-string compressed.
 */
export function encodeDeck(
  entries: DeckCodeEntry[],
  name?: string,
  relics?: string[],
  plan?: Plan,
): string {
  if (entries.length === 0 && !relics?.length) return ''
  const compact = entries.map(({ title, count }) => [title, count])
  const trimmed = name?.trim() || undefined
  const packed = plan && packPlan(plan, [...entries.map((e) => e.title), ...(relics ?? [])])
  return compressToEncodedURIComponent(
    JSON.stringify(
      trimmed || relics || packed
        ? { entries: compact, name: trimmed, relics, plan: packed }
        : compact,
    ),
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
      const relics =
        'relics' in parsed && Array.isArray(parsed.relics)
          ? parsed.relics.filter((r): r is string => typeof r === 'string')
          : undefined
      const plan = 'plan' in parsed ? unpackPlan(parsed.plan) : undefined
      return entries && { entries, name, relics, plan }
    }
    return null
  } catch {
    return null
  }
}
