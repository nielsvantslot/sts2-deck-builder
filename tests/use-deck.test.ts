import { useDeck } from '@/composables/useDeck'
import { findCard } from '@/lib/card-lookup'
import type { Card } from '@/lib/types'
import { describe, expect, it } from 'vitest'

const bash = findCard('Bash', 'ironclad') as Card

describe('useDeck', () => {
  it('adds up a card that is listed twice', () => {
    const deck = useDeck()
    deck.loadDeck([
      { card: bash, count: 1 },
      { card: bash, count: 2 },
    ])
    expect(deck.exportDeck()).toEqual([{ title: 'Bash', count: 3 }])
  })

  it('upgrades one copy at a time', () => {
    const deck = useDeck()
    deck.loadDeck([{ card: bash, count: 2 }])
    deck.upgradeOne(bash)
    expect(deck.exportDeck()).toEqual([
      { title: 'Bash', count: 1 },
      { title: 'Bash+', count: 1 },
    ])
    deck.upgradeOne(bash)
    deck.upgradeOne(bash)
    expect(deck.exportDeck()).toEqual([{ title: 'Bash+', count: 2 }])
  })
})
