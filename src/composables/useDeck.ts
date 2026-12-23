import { upgradeCard } from '@/lib/card-lookup'
import type { Card } from '@/lib/types'
import { computed, ref } from 'vue'

export interface DeckEntry {
  card: Card
  count: number
}

export function useDeck() {
  const deckMap = ref<Map<string, DeckEntry>>(new Map())

  const deckEntries = computed(() =>
    [...deckMap.value.values()].sort((a, b) => a.card.title.localeCompare(b.card.title)),
  )

  const deckSize = computed(() => [...deckMap.value.values()].reduce((sum, e) => sum + e.count, 0))

  const stats = computed(() => {
    const types: Record<string, number> = { Attack: 0, Skill: 0, Power: 0 }
    const costs: Record<string, number> = {}

    for (const { card, count } of deckMap.value.values()) {
      types[card.type] = (types[card.type] || 0) + count
      costs[card.energyCost] = (costs[card.energyCost] || 0) + count
    }

    return { types, costs }
  })

  function addCard(card: Card) {
    const key = card.title
    const existing = deckMap.value.get(key)
    if (existing) {
      existing.count++
    } else {
      deckMap.value.set(key, { card, count: 1 })
    }
    // Trigger reactivity
    deckMap.value = new Map(deckMap.value)
  }

  function removeCard(card: Card) {
    const key = card.title
    const existing = deckMap.value.get(key)
    if (!existing) return
    if (existing.count <= 1) {
      deckMap.value.delete(key)
    } else {
      existing.count--
    }
    deckMap.value = new Map(deckMap.value)
  }

  /** Swap one copy for its upgraded version. */
  function upgradeOne(card: Card) {
    if (card.upgraded || !deckMap.value.has(card.title)) return
    removeCard(card)
    addCard(upgradeCard(card))
  }

  function clearDeck() {
    deckMap.value = new Map()
  }

  function getCount(card: Card): number {
    return deckMap.value.get(card.title)?.count ?? 0
  }

  function loadDeck(cards: { card: Card; count: number }[]) {
    const map = new Map<string, DeckEntry>()
    for (const { card, count } of cards) {
      // The same card can be listed twice, like a guide that adds more copies of a starter card.
      map.set(card.title, { card, count: count + (map.get(card.title)?.count ?? 0) })
    }
    deckMap.value = map
  }

  function exportDeck(): { title: string; count: number }[] {
    return [...deckMap.value.values()].map(({ card, count }) => ({
      title: card.title,
      count,
    }))
  }

  return {
    deckEntries,
    deckSize,
    stats,
    addCard,
    removeCard,
    upgradeOne,
    clearDeck,
    getCount,
    loadDeck,
    exportDeck,
  }
}
