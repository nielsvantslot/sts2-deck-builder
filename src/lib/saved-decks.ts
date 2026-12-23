import { type EncodedDeck, decodeDeck, encodeDeck } from '@/lib/deck-code'
import { createStore, newId } from '@/lib/storage'

export interface SavedDeck extends EncodedDeck {
  id: string
  characterId: string
  name: string
  updatedAt: number
}

const store = createStore<SavedDeck>('sts2-deck:', (id, value) => {
  const { characterId, code, updatedAt } = value as Record<string, unknown>
  const deck = typeof code === 'string' ? decodeDeck(code) : null
  if (!deck || typeof characterId !== 'string' || typeof updatedAt !== 'number') return null
  return { ...deck, id, characterId, name: deck.name ?? '', updatedAt }
})

export const newDeckId = newId
export const getDeck = store.get
export const listDecks = store.list
export const deleteDeck = store.remove

/** Returns false if the browser refused to store it. */
export function saveDeck(deck: Omit<SavedDeck, 'updatedAt'>): boolean {
  const { id, characterId, entries, name, relics, plan } = deck
  return store.set(id, { characterId, code: encodeDeck(entries, name, relics, plan) })
}
