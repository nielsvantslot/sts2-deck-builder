import createdCards from '@/data/created-cards.json'
import type { Card, CreatedCard } from '@/lib/types'

export type EffectGroup = 'Buffs and resources' | 'Debuffs' | 'Mechanics' | 'Keywords'

export interface Effect {
  name: string
  group: EffectGroup
  description: string
  /** Tested against the card's rules text. */
  pattern: RegExp
}

export const EFFECT_GROUPS: EffectGroup[] = [
  'Buffs and resources',
  'Debuffs',
  'Mechanics',
  'Keywords',
]

const effect = (
  group: EffectGroup,
  name: string,
  description: string,
  pattern = new RegExp(`\\b${name}\\b`),
): Effect => ({ name, group, description, pattern })

// Effects are read from the rules text. The data source also has numeric fields for these, but
// they mix up amounts (it says Blade Dance draws 3 cards).
export const EFFECTS: Effect[] = [
  effect(
    'Buffs and resources',
    'Energy',
    'Pays for cards. You normally get 3 each turn.',
    /\bgains? \d+ (?:additional )?Energy\b|\bDouble your Energy\b/i,
  ),
  effect(
    'Buffs and resources',
    'Stars',
    "The Regent's second resource. Unspent Stars carry over between turns.",
    /\bgains? \d+ (?:Energy and \d+ )?Stars?\b/i,
  ),
  effect(
    'Buffs and resources',
    'Card draw',
    'Puts extra cards from your Draw Pile into your Hand.',
    /\bdraws? (?:\d+ (?:additional )?cards?|that many|cards until)\b/i,
  ),
  effect('Buffs and resources', 'Block', 'Absorbs damage until your next turn.'),
  effect('Buffs and resources', 'Strength', 'Each point adds 1 damage to every attack hit.'),
  effect('Buffs and resources', 'Dexterity', 'Each point adds 1 Block to cards that give Block.'),
  effect(
    'Buffs and resources',
    'Focus',
    'Each point makes your Orbs 1 stronger. Plasma is not affected.',
  ),
  effect('Buffs and resources', 'Vigor', 'Adds damage to your next Attack, then is used up.'),
  effect(
    'Buffs and resources',
    'Plating',
    'Gives that much Block each turn, and drops by 1 every turn.',
  ),
  effect('Buffs and resources', 'Thorns', 'Deals damage back whenever you are attacked.'),
  effect('Buffs and resources', 'Intangible', 'All damage and HP loss is reduced to 1.'),
  effect('Buffs and resources', 'Artifact', 'Blocks the next debuff.'),

  effect('Debuffs', 'Vulnerable', 'Takes 50% more damage from Attacks.'),
  effect('Debuffs', 'Weak', 'Deals 25% less damage with Attacks.'),
  effect('Debuffs', 'Poison', 'Loses that much HP each turn, then Poison drops by 1.'),
  effect(
    'Debuffs',
    'Doom',
    'Dies at the end of its turn if its HP is equal to or lower than its Doom.',
  ),

  effect(
    'Mechanics',
    'Channel',
    'Puts an Orb in your first empty slot. If all slots are full, your first Orb is Evoked.',
    /\bChannel(?:s|ed)?\b/,
  ),
  effect(
    'Mechanics',
    'Evoke',
    'Uses up an Orb for its stronger, one-time effect.',
    /\bEvoke[sd]?\b/,
  ),
  effect(
    'Mechanics',
    'Lightning',
    'Orb. Deals 3 damage to a random enemy each turn, or 8 when Evoked.',
  ),
  effect('Mechanics', 'Frost', 'Orb. Gives 2 Block each turn, or 5 when Evoked.'),
  effect(
    'Mechanics',
    'Dark',
    'Orb. Grows by 6 damage each turn, then hits the enemy with the lowest HP when Evoked.',
  ),
  effect('Mechanics', 'Plasma', 'Orb. Gives 1 Energy each turn, or 2 when Evoked.'),
  effect(
    'Mechanics',
    'Glass',
    'Orb. Deals 4 damage to ALL enemies each turn and shrinks by 1. Deals double when Evoked.',
  ),
  effect(
    'Mechanics',
    'Summon',
    'Brings Osty into the fight. If he is already there, raises his Max HP instead.',
    /\bSummons?\b/,
  ),
  effect('Mechanics', 'Osty', "The Necrobinder's left hand, who fights beside her."),
  effect(
    'Mechanics',
    'Forge',
    'Adds damage to Sovereign Blade. The first Forge each combat puts it in your Hand.',
    /\bForges?\b/,
  ),
  effect('Mechanics', 'Replay', 'The card is played an extra time.'),
  effect(
    'Mechanics',
    'Transform',
    'Turns a card into a different random card.',
    /\bTransform(?:s|ed)?\b/,
  ),
  effect('Mechanics', 'Fatal', 'Triggers if this card kills an enemy that is not a minion.'),
  effect('Mechanics', 'Inky', 'The card also applies 1 Weak.'),

  effect(
    'Keywords',
    'Exhaust',
    'An Exhausted card is gone until the end of combat.',
    /\bExhaust(?:s|ed)?\b/,
  ),
  effect('Keywords', 'Ethereal', 'Exhausts if it is still in your Hand at the end of your turn.'),
  effect(
    'Keywords',
    'Retain',
    'Stays in your Hand at the end of your turn.',
    /\bRetain(?:s|ed)?\b/,
  ),
  effect('Keywords', 'Innate', 'Always in your Hand at the start of combat.'),
  effect('Keywords', 'Sly', 'Plays itself for free if you discard it during your turn.'),
  effect('Keywords', 'Eternal', 'Cannot be removed from your deck or Transformed.'),
]

const created = (createdCards as CreatedCard[]).map((card) => ({
  card,
  pattern: new RegExp(`\\b${card.title.replace(/[^\w\s]/g, '\\$&')}s?\\b`),
}))

/** The parts of a card this module needs. */
type RulesText = Pick<Card, 'description'>

export function getEffects(card: RulesText): Effect[] {
  return EFFECTS.filter((e) => e.pattern.test(card.description))
}

/** Cards named in the rules text that only exist in combat, like Shiv. */
export function getCreatedCards(card: RulesText): CreatedCard[] {
  return created.filter((c) => c.pattern.test(card.description)).map((c) => c.card)
}

/** Everything a card can be filtered on: effect names plus created card titles. */
export function getEffectNames(card: RulesText): string[] {
  return [...getEffects(card).map((e) => e.name), ...getCreatedCards(card).map((c) => c.title)]
}

/** How many cards in a deck involve each effect, most common first. */
export function countEffects(entries: { card: RulesText; count: number }[]) {
  const counts = new Map<string, number>()
  for (const { card, count } of entries) {
    for (const name of getEffectNames(card)) counts.set(name, (counts.get(name) ?? 0) + count)
  }
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
}

/** Filter options for a set of cards, leaving out effects none of them have. */
export function getEffectOptions(cards: RulesText[]): { label: string; names: string[] }[] {
  const present = new Set(cards.flatMap(getEffectNames))
  return [
    ...EFFECT_GROUPS.map((group) => ({
      label: group as string,
      names: EFFECTS.filter((e) => e.group === group && present.has(e.name)).map((e) => e.name),
    })),
    {
      label: 'Creates or uses',
      names: created.map((c) => c.card.title).filter((title) => present.has(title)),
    },
  ].filter((group) => group.names.length)
}

export function describeEffect(name: string): string {
  return (
    EFFECTS.find((e) => e.name === name)?.description ??
    created.find((c) => c.card.title === name)?.card.description ??
    ''
  )
}
