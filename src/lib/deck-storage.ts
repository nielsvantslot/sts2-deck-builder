import { type DeckCodeEntry, type EncodedDeck, decodeDeck, encodeDeck } from '@/lib/deck-code'

const key = (characterId: string) => `sts2-draft:${characterId}`

// Storage can throw (private mode, blocked, full). Losing a draft is better than a broken builder.

export function saveDraft(characterId: string, entries: DeckCodeEntry[], name: string): void {
  try {
    if (entries.length) localStorage.setItem(key(characterId), encodeDeck(entries, name))
    else localStorage.removeItem(key(characterId))
  } catch {}
}

export function loadDraft(characterId: string): EncodedDeck | null {
  try {
    return decodeDeck(localStorage.getItem(key(characterId)) ?? '')
  } catch {
    return null
  }
}
