import { type DeckCodeEntry, type EncodedDeck, decodeDeck, encodeDeck } from '@/lib/deck-code'
import { startingRelic } from '@/lib/relics'
import { STARTER_DECKS } from '@/lib/starter-decks'
import { createStore, newId } from '@/lib/storage'

export type RunResult = 'active' | 'won' | 'lost'

export interface Run {
  id: string
  characterId: string
  /** The build to aim for. */
  target: EncodedDeck
  /** What the player has. Upgraded copies are titled "Bash+". */
  entries: DeckCodeEntry[]
  relics: string[]
  result: RunResult
  /** The "another guide fits better" hint has been answered. */
  hintSeen: boolean
  updatedAt: number
}

const store = createStore<Run>('sts2-run:', (id, value) => {
  const { characterId, target, deck, result, hintSeen, updatedAt } = value as Record<
    string,
    unknown
  >
  const goal = typeof target === 'string' ? decodeDeck(target) : null
  const own = typeof deck === 'string' ? decodeDeck(deck) : null
  if (!goal || typeof characterId !== 'string' || typeof updatedAt !== 'number') return null
  return {
    id,
    characterId,
    target: goal,
    entries: own?.entries ?? [],
    relics: own?.relics ?? [],
    result: result === 'won' || result === 'lost' ? result : 'active',
    hintSeen: hintSeen === true,
    updatedAt,
  }
})

export const getRun = store.get
export const listRuns = store.list
export const deleteRun = store.remove

/** Returns false if the browser refused to store it. */
export function saveRun(run: Omit<Run, 'updatedAt'>): boolean {
  const { id, characterId, target, entries, relics, result, hintSeen } = run
  return store.set(id, {
    characterId,
    target: encodeDeck(target.entries, target.name, target.relics, target.plan),
    deck: encodeDeck(entries, '', relics),
    result,
    hintSeen,
  })
}

/** Start with the character's starter deck. Returns the run's id, or null if it can't be saved. */
export function startRun(characterId: string, target: EncodedDeck): string | null {
  const id = newId()
  const saved = saveRun({
    id,
    characterId,
    target,
    entries: (STARTER_DECKS[characterId]?.cards ?? []).map(({ title, count }) => ({
      title,
      count,
    })),
    relics: startingRelic(characterId),
    result: 'active',
    hintSeen: false,
  })
  return saved ? id : null
}

/** Change the number of copies of a card, dropping it at zero. */
export function changeCount(
  entries: DeckCodeEntry[],
  title: string,
  change: number,
): DeckCodeEntry[] {
  const count = (entries.find((e) => e.title === title)?.count ?? 0) + change
  const others = entries.filter((e) => e.title !== title)
  if (count <= 0) return others
  return entries.length === others.length
    ? [...entries, { title, count }]
    : entries.map((e) => (e.title === title ? { title, count } : e))
}
