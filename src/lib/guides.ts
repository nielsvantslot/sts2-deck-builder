import type { FeaturedDeck } from '@/data/decks'
import type { EncodedDeck } from '@/lib/deck-code'
import { type Plan, emptyPlan, setPriority } from '@/lib/plan'
import { startingRelic } from '@/lib/relics'
import { STARTER_DECKS } from '@/lib/starter-decks'

const PRIORITY = { core: 'core', high: 'good', situational: 'optional' } as const

export function guidePlan(guide: FeaturedDeck): Plan {
  return guide.pickups.reduce(
    (plan, { title, priority }) => setPriority(plan, title, PRIORITY[priority ?? 'high']),
    emptyPlan(),
  )
}

/** A guide as a deck to aim for: starter cards, pickups and the relics it recommends. */
export function guideTarget(guide: FeaturedDeck): EncodedDeck & { characterId: string } {
  const counts = new Map<string, number>()
  for (const { title, count } of [
    ...(STARTER_DECKS[guide.characterId]?.cards ?? []),
    ...guide.pickups,
  ]) {
    counts.set(title, (counts.get(title) ?? 0) + count)
  }
  const picks = guide.relics.map((r) => r.name)
  return {
    characterId: guide.characterId,
    name: guide.name,
    entries: [...counts].map(([title, count]) => ({ title, count })),
    relics: [...startingRelic(guide.characterId), ...picks],
    plan: picks.reduce((plan, name) => setPriority(plan, name, 'optional'), guidePlan(guide)),
  }
}
