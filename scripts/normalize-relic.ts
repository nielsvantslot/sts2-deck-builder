import { z } from 'zod'
import type { Relic } from '../src/lib/types'
import { plainText } from './normalize-card'

export const RawRelicSchema = z.object({
  name: z.string().min(1),
  description: z.string().min(1),
  rarity_key: z.string(),
  // Strict, so a new character or rarity fails the import instead of slipping into the UI.
  pool: z.enum(['shared', 'ironclad', 'silent', 'defect', 'necrobinder', 'regent']),
  image_url: z.string(),
})

export type RawRelic = z.infer<typeof RawRelicSchema>

const RaritySchema = z.enum(['Starter', 'Common', 'Uncommon', 'Rare', 'Shop', 'Ancient', 'Event'])

/** Returns null for Circlet, the filler you get when the game has run out of relics. */
export function normalizeRelic(raw: RawRelic): Relic | null {
  if (raw.rarity_key === 'None') return null
  const icon = raw.image_url.match(/\/([\w-]+)\.webp$/)?.[1]
  if (!icon) throw new Error(`${raw.name} has no usable icon: ${raw.image_url}`)
  return {
    name: raw.name.trim(),
    description: plainText(raw.description),
    rarity: RaritySchema.parse(raw.rarity_key),
    character: raw.pool,
    icon,
  }
}
