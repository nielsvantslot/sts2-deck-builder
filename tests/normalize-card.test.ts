import { describe, expect, it } from 'vitest'
import {
  type RawCard,
  normalizeCard,
  normalizeCreatedCard,
  plainText,
  withKeywords,
} from '../scripts/normalize-card'

const raw: RawCard = {
  name: 'Bash',
  description: 'Deal 8 damage.\nApply 2 [gold]Vulnerable[/gold].',
  cost: 2,
  is_x_cost: null,
  star_cost: null,
  is_x_star_cost: null,
  type: 'Attack',
  rarity: 'Basic',
  color: 'ironclad',
  keywords: null,
  vars: null,
  upgrade: { damage: '+2', vulnerable: '+1' },
  upgrade_description: 'Deal 10 damage.\nApply 3 [gold]Vulnerable[/gold].',
}

describe('plainText', () => {
  it('writes energy and star icons out as words', () => {
    expect(plainText('Gain [energy:2].')).toBe('Gain 2 Energy.')
    expect(plainText('Gain [star:1].\nThen [star:3].')).toBe('Gain 1 Star. Then 3 Stars.')
    expect(plainText('Put ALL 0[energy:1] cards')).toBe('Put ALL 0 Energy cards')
    expect(plainText('costs 0 [energy:1].')).toBe('costs 0 Energy.')
    expect(plainText('Gain 9 [star:1].')).toBe('Gain 9 Stars.')
    expect(plainText('Costs 1 less [energy:1] for')).toBe('Costs 1 less Energy for')
    expect(plainText('2 Block for each [star:1] spent')).toBe('2 Block for each Star spent')
  })

  it('does not read a bare star icon as an amount', () => {
    expect(plainText('Whenever you spend or gain [star:1], deal')).toBe(
      'Whenever you spend or gain Stars, deal',
    )
    expect(plainText('Whenever you spend [star:1], gain')).toBe('Whenever you spend Stars, gain')
    expect(plainText('cards that have a [star:1] cost.')).toBe('cards that have a Star cost.')
  })
})

describe('withKeywords', () => {
  it('puts keywords back around the rules text', () => {
    expect(withKeywords('Gain 10 Block.', ['Exhaust', 'Innate'])).toBe(
      'Innate. Gain 10 Block. Exhaust.',
    )
  })

  it('fails on a keyword it does not know', () => {
    expect(() => withKeywords('x', ['Mystery'])).toThrow('Mystery')
  })
})

describe('normalizeCard', () => {
  it('maps a raw card', () => {
    expect(normalizeCard(raw)).toEqual({
      title: 'Bash',
      description: 'Deal 8 damage. Apply 2 Vulnerable.',
      character: 'Ironclad',
      type: 'Attack',
      energyCost: '2',
      rarity: 'Starter',
      upgrade: { description: 'Deal 10 damage. Apply 3 Vulnerable.' },
    })
  })

  it('handles upgrades that only change cost or keywords', () => {
    const upgrade = (fields: Partial<RawCard>) =>
      normalizeCard({ ...raw, upgrade_description: null, ...fields })?.upgrade
    expect(upgrade({ upgrade: { cost: 1 } })).toEqual({ energyCost: '1' })
    expect(upgrade({ upgrade: { remove_exhaust: 1 }, keywords: ['Exhaust'] })).toEqual({
      description: 'Deal 8 damage. Apply 2 Vulnerable.',
    })
    expect(upgrade({ upgrade: { add_innate: 1 } })).toEqual({
      description: 'Innate. Deal 8 damage. Apply 2 Vulnerable.',
    })
    expect(() => upgrade({ upgrade: { add_mystery: 1 } })).toThrow('Mystery')
    expect(() => upgrade({ upgrade: {} })).toThrow('changes nothing')
  })

  it('raises base damage the source forgot to update', () => {
    const card = normalizeCard({
      ...raw,
      vars: { CalculatedDamage: 8 },
      upgrade: { calculationbase: '+1', extradamage: '+2' },
      upgrade_description: 'Deal 8 damage.\nDeals 6 additional damage for each card drawn.',
    })
    expect(card?.upgrade.description).toBe(
      'Deal 9 damage. Deals 6 additional damage for each card drawn.',
    )
  })

  it('maps X costs', () => {
    expect(normalizeCard({ ...raw, cost: -1, is_x_cost: true })?.energyCost).toBe('X')
  })

  it('keeps Star costs, including X', () => {
    expect(normalizeCard({ ...raw, star_cost: 3 })?.starCost).toBe('3')
    expect(normalizeCard({ ...raw, is_x_star_cost: true })?.starCost).toBe('X')
    expect(normalizeCard(raw)).not.toHaveProperty('starCost')
  })

  it('normalizes created cards, without a cost when unplayable', () => {
    const wound = { ...raw, name: 'Wound', description: '', cost: -1, color: 'status' }
    expect(normalizeCreatedCard({ ...wound, type: 'Status', keywords: ['Unplayable'] })).toEqual({
      title: 'Wound',
      description: 'Unplayable.',
      type: 'Status',
    })
    expect(normalizeCreatedCard(raw)).toBeNull()
  })

  it('skips cards that cannot be in a deck', () => {
    expect(normalizeCard({ ...raw, color: 'curse', type: 'Curse' })).toBeNull()
  })

  it('rejects unknown rarities', () => {
    expect(() => normalizeCard({ ...raw, rarity: 'Mythic' })).toThrow()
  })
})
