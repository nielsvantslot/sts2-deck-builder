import allCards from '@/data/cards.json'
import type { DeckCodeEntry } from '@/lib/deck-code'
import type { Card } from '@/lib/types'

// Strike and Defend exist once per character, so a title alone doesn't identify a card.
const cardsByKey = new Map(
  (allCards as Card[]).map((c) => [`${c.character.toLowerCase()}:${c.title}`, c]),
)

/** Find a card available to this character: their own first, then colorless. */
export function findCard(title: string, characterId: string): Card | undefined {
  return cardsByKey.get(`${characterId}:${title}`) ?? cardsByKey.get(`colorless:${title}`)
}

/** Resolve deck entries to cards, listing titles that no longer exist. */
export function resolveEntries(entries: DeckCodeEntry[], characterId: string) {
  const cards: { card: Card; count: number }[] = []
  const missing: string[] = []
  for (const { title, count } of entries) {
    const card = findCard(title, characterId)
    if (card) cards.push({ card, count })
    else missing.push(title)
  }
  return { cards, missing }
}

/** Order energy costs numerically, with X last. */
export function compareCost(a: string, b: string): number {
  if (a === b) return 0
  if (a === 'X') return 1
  if (b === 'X') return -1
  return Number(a) - Number(b)
}
