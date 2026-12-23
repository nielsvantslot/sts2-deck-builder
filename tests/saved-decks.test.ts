import { deleteDeck, getDeck, listDecks, saveDeck } from '@/lib/saved-decks'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const deck = (id: string, characterId = 'ironclad') => ({
  id,
  characterId,
  name: `Deck ${id}`,
  entries: [{ title: 'Bash+', count: 1 }],
  relics: ['Vajra'],
  plan: { priorities: { Bash: 'core' as const }, alternatives: {}, note: 'Hi' },
})

describe('saved decks', () => {
  let store: Map<string, string>

  beforeEach(() => {
    vi.useFakeTimers()
    store = new Map([['someone-elses-key', 'x']])
    vi.stubGlobal('localStorage', {
      get length() {
        return store.size
      },
      key: (i: number) => [...store.keys()][i] ?? null,
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    })
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('saves, lists newest first and deletes', () => {
    vi.setSystemTime(1000)
    saveDeck(deck('a'))
    vi.setSystemTime(2000)
    expect(saveDeck(deck('b', 'silent'))).toBe(true)
    expect(listDecks().map((d) => d.id)).toEqual(['b', 'a'])
    expect(getDeck('a')).toEqual({ ...deck('a'), updatedAt: 1000 })
    deleteDeck('a')
    expect(getDeck('a')).toBeNull()
    expect(getDeck('b')).not.toBeNull()
  })

  it('skips corrupt decks', () => {
    saveDeck(deck('a'))
    store.set('sts2-deck:b', 'garbage')
    store.set('sts2-deck:c', '{"characterId":"silent","code":"nope","updatedAt":1}')
    expect(listDecks().map((d) => d.id)).toEqual(['a'])
  })

  it('does not throw when storage is blocked', () => {
    vi.stubGlobal('localStorage', {
      get length(): number {
        throw new Error('blocked')
      },
    })
    expect(saveDeck(deck('a'))).toBe(false)
    expect(() => deleteDeck('a')).not.toThrow()
    expect(getDeck('a')).toBeNull()
    expect(listDecks()).toEqual([])
  })
})
