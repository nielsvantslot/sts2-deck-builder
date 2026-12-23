import type { DeckCodeEntry, EncodedDeck } from '@/lib/deck-code'
import { PRIORITIES, type Priority, baseTitle, emptyPlan, priorityOf } from '@/lib/plan'
import { startingRelic } from '@/lib/relics'
import { STARTER_DECKS } from '@/lib/starter-decks'

/** The parts of a run that matter for comparing it with a build. */
export interface Holding {
  characterId: string
  target: EncodedDeck
  entries: DeckCodeEntry[]
  relics: string[]
}

export interface TargetItem {
  kind: 'card' | 'relic'
  title: string
  priority: Priority
  want: number
  /** Copies in hand, replacements included. Never more than `want`. */
  have: number
  /** Copies the character starts the run with. */
  start: number
  alternatives: string[]
}

export type Verdict =
  | { kind: 'needed' | 'enough'; priority: Priority; have: number; want: number }
  | { kind: 'replacement'; priority: Priority; replaces: string }
  | { kind: 'none' }

/** Copies per card, counting upgraded ones as the normal card. */
function countCopies(entries: DeckCodeEntry[]): Map<string, number> {
  const counts = new Map<string, number>()
  for (const { title, count } of entries) {
    const key = baseTitle(title)
    counts.set(key, (counts.get(key) ?? 0) + count)
  }
  return counts
}

/** Everything the build wants beyond what the character starts with, core first. */
export function targetItems({ characterId, target, entries, relics }: Holding): TargetItem[] {
  const plan = target.plan ?? emptyPlan()
  const starter = countCopies(STARTER_DECKS[characterId]?.cards ?? [])
  const wanted = countCopies(target.entries)
  const spare = countCopies(entries)
  const byPriority = (a: TargetItem, b: TargetItem) =>
    PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority)

  const cards = [...wanted].map(([title, want]): TargetItem => {
    // A card first counts for its own place. Only spare copies can replace another card.
    const own = spare.get(title) ?? 0
    const have = Math.min(own, want)
    spare.set(title, own - have)
    return {
      kind: 'card',
      title,
      priority: priorityOf(plan, title),
      want,
      have,
      start: Math.min(starter.get(title) ?? 0, want),
      alternatives: plan.alternatives[title] ?? [],
    }
  })
  cards.sort(byPriority)
  for (const item of cards) {
    for (const title of item.alternatives) {
      const used = Math.min(item.want - item.have, spare.get(title) ?? 0)
      item.have += used
      spare.set(title, (spare.get(title) ?? 0) - used)
    }
  }

  const start = startingRelic(characterId)
  const relicItems = [...new Set(target.relics ?? [])]
    .filter((name) => !start.includes(name))
    .map(
      (name): TargetItem => ({
        kind: 'relic',
        title: name,
        priority: priorityOf(plan, name),
        want: 1,
        have: relics.includes(name) ? 1 : 0,
        start: 0,
        alternatives: [],
      }),
    )
  return [...cards.filter((i) => i.want > i.start), ...relicItems].sort(byPriority)
}

export function progress(items: TargetItem[], priority: Priority) {
  const cards = items.filter((i) => i.kind === 'card' && i.priority === priority)
  return {
    have: cards.reduce((sum, i) => sum + i.have, 0),
    want: cards.reduce((sum, i) => sum + i.want, 0),
  }
}

/** What the build says about a card or relic you can take. */
export function judge(items: TargetItem[], title: string): Verdict {
  const key = baseTitle(title)
  const own = items.find((i) => i.title === key)
  if (own && own.have < own.want) {
    return { kind: 'needed', priority: own.priority, have: own.have, want: own.want }
  }
  const other = items.find((i) => i.have < i.want && i.alternatives.includes(key))
  if (other) return { kind: 'replacement', priority: other.priority, replaces: other.title }
  if (own) return { kind: 'enough', priority: own.priority, have: own.have, want: own.want }
  return { kind: 'none' }
}

const WEIGHT: Record<Priority, number> = { core: 3, good: 2, optional: 1 }

/** How far the cards picked up during the run go towards a build. */
function fit(items: TargetItem[]) {
  const picked = items.filter((i) => i.kind === 'card' && i.have > i.start)
  return {
    score: picked.reduce((sum, i) => sum + (i.have - i.start) * WEIGHT[i.priority], 0),
    core: picked.some((i) => i.priority === 'core'),
  }
}

/** Points another build must be ahead by. Two core cards, so one lucky find isn't enough. */
const CLEARLY_BETTER = 6

/** A build that fits the run clearly better than the current one, if there is any. */
export function betterFit<T extends EncodedDeck & { characterId: string }>(
  holding: Holding,
  builds: T[],
): T | null {
  const current = fit(targetItems(holding)).score
  let best: T | null = null
  let bestScore = current + CLEARLY_BETTER - 1
  for (const build of builds) {
    if (build.characterId !== holding.characterId || build.name === holding.target.name) continue
    const { score, core } = fit(targetItems({ ...holding, target: build }))
    if (core && score > bestScore) {
      best = build
      bestScore = score
    }
  }
  return best
}
