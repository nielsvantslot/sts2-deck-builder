import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { loadDraft, saveDraft } from '@/lib/deck-storage'

describe('deck-storage', () => {
  let store: Map<string, string>

  beforeEach(() => {
    store = new Map()
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('keeps a separate draft per character', () => {
    saveDraft('ironclad', [{ title: 'Bash', count: 1 }], 'Mine')
    expect(loadDraft('ironclad')).toEqual({ entries: [{ title: 'Bash', count: 1 }], name: 'Mine' })
    expect(loadDraft('silent')).toBeNull()
  })

  it('removes the draft when the deck is emptied', () => {
    saveDraft('ironclad', [{ title: 'Bash', count: 1 }], '')
    saveDraft('ironclad', [], '')
    expect(store.size).toBe(0)
  })

  it('ignores corrupt drafts', () => {
    saveDraft('ironclad', [{ title: 'Bash', count: 1 }], '')
    for (const key of store.keys()) store.set(key, 'garbage')
    expect(loadDraft('ironclad')).toBeNull()
  })

  it('does not throw when storage is blocked', () => {
    const blocked = () => {
      throw new Error('blocked')
    }
    vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked, removeItem: blocked })
    expect(() => saveDraft('ironclad', [{ title: 'Bash', count: 1 }], '')).not.toThrow()
    expect(loadDraft('ironclad')).toBeNull()
  })
})
