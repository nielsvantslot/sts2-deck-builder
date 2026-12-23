import allRelics from '@/data/relics.json'
import { CHARACTER_MAP } from '@/lib/constants'
import type { Relic, RelicRarity } from '@/lib/types'

export const RELIC_RARITIES: RelicRarity[] = [
  'Starter',
  'Common',
  'Uncommon',
  'Rare',
  'Shop',
  'Ancient',
  'Event',
]

/** Relics this character can find: the shared ones and their own. */
export function relicsFor(characterId: string): Relic[] {
  return (allRelics as Relic[]).filter(
    (r) => r.character === 'shared' || r.character === characterId,
  )
}

export function startingRelic(characterId: string): string[] {
  const name = CHARACTER_MAP[characterId]?.relic.name
  return name ? [name] : []
}

/** Look up relics by name, listing names this character can't have. */
export function resolveRelics(names: string[], characterId: string) {
  const byName = new Map(relicsFor(characterId).map((r) => [r.name, r]))
  const relics: Relic[] = []
  const missing: string[] = []
  for (const name of new Set(names)) {
    const relic = byName.get(name)
    if (relic) relics.push(relic)
    else missing.push(name)
  }
  return { relics, missing }
}

export function relicIconUrl(relic: Relic): string {
  return `https://cdn.spire-codex.com/relics/${relic.icon}.webp`
}
