import { z } from 'zod'
import type { Card, CreatedCard } from '../src/lib/types'

export const RawCardSchema = z.object({
  name: z.string().min(1),
  description: z.string(),
  cost: z.number().int(),
  is_x_cost: z.boolean().nullable(),
  star_cost: z.number().int().nullable(),
  is_x_star_cost: z.boolean().nullable(),
  type: z.string(),
  rarity: z.string(),
  color: z.string(),
  keywords: z.array(z.string()).nullable(),
  vars: z.record(z.unknown()).nullable(),
  upgrade: z.record(z.union([z.string(), z.number()])).nullable(),
  upgrade_description: z.string().nullable(),
})

export type RawCard = z.infer<typeof RawCardSchema>

// The API also returns curses, statuses, tokens, etc. Those can't be drafted into a deck.
const CHARACTERS: Record<string, string> = {
  ironclad: 'Ironclad',
  silent: 'Silent',
  defect: 'Defect',
  necrobinder: 'Necrobinder',
  regent: 'Regent',
  colorless: 'Colorless',
}

// Strict enums: an unknown type or rarity should fail the import, not slip into the UI.
const TypeSchema = z.enum(['Attack', 'Skill', 'Power'])
const RaritySchema = z.enum(['Starter', 'Common', 'Uncommon', 'Rare', 'Ancient'])

const LEADING_KEYWORDS = ['Innate', 'Ethereal', 'Retain', 'Sly', 'Eternal', 'Unplayable']
const TRAILING_KEYWORDS = ['Exhaust']

type Icon = 'energy' | 'star'

function unit(icon: Icon, amount: string): string {
  if (icon === 'energy') return 'Energy'
  return amount === '1' ? 'Star' : 'Stars'
}

/** Turn the API's icon tags and colour markup into plain text. */
export function plainText(description: string): string {
  return (
    description
      // Colour tags can sit between a number and its icon.
      .replace(/\[\/?[a-z]+\]/g, '')
      // Here the star icon means Stars in general, not an amount of one.
      .replace(/\bspend or gain \[star:1\]/g, 'spend or gain Stars')
      .replace(/\byou spend \[star:1\]/g, 'you spend Stars')
      .replace(/\ba \[star:1\] cost/g, 'a Star cost')
      // Relics put the amount after "additional": "an additional [energy:2]".
      .replace(
        /\ban additional \[(energy|star):(\d+)\]/g,
        (_, icon: Icon, n: string) => `${n} additional ${unit(icon, n)}`,
      )
      .replace(/\bunspent \[(energy|star):1\]/g, (_, icon: Icon) => `unspent ${unit(icon, 'X')}`)
      // An icon after a number is just the unit: "0[energy:1]", "9 [star:1]", "1 less [energy:1]".
      .replace(/\b(\d+|X)( less| more)? ?\[(energy|star):1\]/g, (_, n: string, word, icon: Icon) =>
        word ? `${n}${word} ${unit(icon, '1')}` : `${n} ${unit(icon, n)}`,
      )
      .replace(
        /\b(each|every|per) \[(energy|star):1\]/gi,
        (_, word: string, icon: Icon) => `${word} ${unit(icon, '1')}`,
      )
      // On its own, the icon carries the amount.
      .replace(/\[(energy|star):(\d+)\]/g, (_, icon: Icon, n: string) => `${n} ${unit(icon, n)}`)
      .replace(/\s+/g, ' ')
      .trim()
  )
}

/** The API lists keywords separately from the rules text; the card face needs both. */
export function withKeywords(text: string, keywords: string[]): string {
  const unknown = keywords.filter(
    (k) => !LEADING_KEYWORDS.includes(k) && !TRAILING_KEYWORDS.includes(k),
  )
  if (unknown.length) throw new Error(`Unknown card keyword: ${unknown.join(', ')}`)

  const sentence = (k: string) => `${k}.`
  return [
    ...LEADING_KEYWORDS.filter((k) => keywords.includes(k)).map(sentence),
    text,
    ...TRAILING_KEYWORDS.filter((k) => keywords.includes(k)).map(sentence),
  ]
    .filter(Boolean)
    .join(' ')
}

/** Keywords after upgrading, from flags like add_innate and remove_exhaust. */
export function upgradeKeywords(keywords: string[], upgrade: object): string[] {
  const result = new Set(keywords)
  for (const key of Object.keys(upgrade)) {
    const [, action, word] = key.match(/^(add|remove)_(\w+)$/) ?? []
    if (!action || !word) continue
    const keyword = word.charAt(0).toUpperCase() + word.slice(1)
    if (action === 'add') result.add(keyword)
    else if (!result.delete(keyword)) throw new Error(`Can't remove ${keyword}: card lacks it`)
  }
  return [...result]
}

/**
 * For cards whose damage scales with something, the source's upgraded text still shows the old
 * base damage. Raise it here.
 */
function raiseBaseDamage(text: string, raw: RawCard): string {
  const base = raw.vars?.CalculatedDamage
  const extra = Number(raw.upgrade?.calculationbase ?? 0)
  if (typeof base !== 'number' || !extra) return text
  return text.replace(new RegExp(`(\\bdeals? )${base}( damage)`, 'i'), `$1${base + extra}$2`)
}

function normalizeUpgrade(raw: RawCard, base: string): Card['upgrade'] {
  const changes = raw.upgrade ?? {}
  // The source leaves the description empty when only the cost or keywords change.
  const description = withKeywords(
    raiseBaseDamage(plainText(raw.upgrade_description ?? raw.description), raw),
    upgradeKeywords(raw.keywords ?? [], changes),
  )
  const upgrade = {
    ...(description !== base && { description }),
    // Unlike the other changes, cost is the new value and not a difference.
    ...(changes.cost !== undefined && { energyCost: String(changes.cost) }),
  }
  if (!Object.keys(upgrade).length) throw new Error(`Upgrading ${raw.name} changes nothing`)
  return upgrade
}

/** Returns null for cards that can't be part of a deck. */
export function normalizeCard(raw: RawCard): Card | null {
  const character = CHARACTERS[raw.color]
  if (!character) return null
  if (raw.cost < 0 && !raw.is_x_cost) throw new Error(`${raw.name} has no usable cost`)

  const description = withKeywords(plainText(raw.description), raw.keywords ?? [])
  return {
    title: raw.name.trim(),
    description,
    character,
    type: TypeSchema.parse(raw.type),
    energyCost: raw.is_x_cost ? 'X' : String(raw.cost),
    ...(raw.is_x_star_cost
      ? { starCost: 'X' }
      : raw.star_cost !== null && { starCost: String(raw.star_cost) }),
    rarity: RaritySchema.parse(raw.rarity === 'Basic' ? 'Starter' : raw.rarity),
    upgrade: normalizeUpgrade(raw, description),
  }
}

const CreatedTypeSchema = z.enum(['Attack', 'Skill', 'Power', 'Status'])

/** Returns null for anything that isn't created by other cards during combat. */
export function normalizeCreatedCard(raw: RawCard): CreatedCard | null {
  if (raw.color !== 'token' && raw.color !== 'status') return null
  const keywords = raw.keywords ?? []
  return {
    title: raw.name.trim(),
    description: withKeywords(plainText(raw.description), keywords),
    type: CreatedTypeSchema.parse(raw.type),
    ...(!keywords.includes('Unplayable') && {
      energyCost: raw.is_x_cost ? 'X' : String(raw.cost),
    }),
  }
}
