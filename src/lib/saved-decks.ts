import { type DeckCodeEntry, decodeDeck, encodeDeck } from '@/lib/deck-code'

export interface SavedDeck {
  id: string
  characterId: string
  name: string
  entries: DeckCodeEntry[]
  /** Relic names. Missing in decks saved before relics existed. */
  relics?: string[]
  updatedAt: number
}

// One key per deck, so two open tabs can't overwrite each other's list.
const PREFIX = 'sts2-deck:'

// Storage can throw (private mode, blocked, full). Losing a save is better than a broken builder.
function attempt<T>(action: () => T, fallback: T): T {
  try {
    return action()
  } catch {
    return fallback
  }
}

function parse(id: string, value: string | null): SavedDeck | null {
  return attempt(() => {
    const { characterId, code, updatedAt } = JSON.parse(value ?? 'null')
    const deck = decodeDeck(code)
    if (!deck || typeof characterId !== 'string' || typeof updatedAt !== 'number') return null
    const { name = '', entries, relics } = deck
    return { id, characterId, name, entries, relics, updatedAt }
  }, null)
}

export function newDeckId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}

export function getDeck(id: string): SavedDeck | null {
  return attempt(() => parse(id, localStorage.getItem(PREFIX + id)), null)
}

/** All saved decks, most recently changed first. */
export function listDecks(): SavedDeck[] {
  return attempt(() => {
    const decks: SavedDeck[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (!key?.startsWith(PREFIX)) continue
      const deck = parse(key.slice(PREFIX.length), localStorage.getItem(key))
      if (deck) decks.push(deck)
    }
    return decks.sort((a, b) => b.updatedAt - a.updatedAt)
  }, [])
}

/** Returns false if the browser refused to store it. */
export function saveDeck(deck: Omit<SavedDeck, 'updatedAt'>): boolean {
  const { id, characterId, entries, name, relics } = deck
  const value = { characterId, code: encodeDeck(entries, name, relics), updatedAt: Date.now() }
  return attempt(() => {
    localStorage.setItem(PREFIX + id, JSON.stringify(value))
    return true
  }, false)
}

export function deleteDeck(id: string): void {
  attempt(() => localStorage.removeItem(PREFIX + id), undefined)
}
