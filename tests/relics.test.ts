import { useRelics } from '@/composables/useRelics'
import { FEATURED_DECKS } from '@/data/decks'
import allRelics from '@/data/relics.json'
import { CHARACTERS } from '@/lib/constants'
import { getEffectNames } from '@/lib/effects'
import { relicsFor, resolveRelics } from '@/lib/relics'
import { describe, expect, it } from 'vitest'
import { normalizeRelic } from '../scripts/normalize-relic'

const raw = {
  name: 'Lantern',
  description: 'Start each combat with an additional [energy:1].',
  rarity_key: 'Common',
  pool: 'shared' as const,
  image_url: '/static/images/relics/lantern.webp',
}

describe('importing relics', () => {
  it('cleans up the text and keeps the icon name', () => {
    expect(normalizeRelic(raw)).toEqual({
      name: 'Lantern',
      description: 'Start each combat with 1 additional Energy.',
      rarity: 'Common',
      character: 'shared',
      icon: 'lantern',
    })
  })

  it('reads the other icon wordings', () => {
    const text = (description: string) => normalizeRelic({ ...raw, description })?.description
    expect(text('Powers cost [blue]1[/blue] more [energy:1].')).toBe('Powers cost 1 more Energy.')
    expect(text('For every [blue]10[/blue] [star:1] spent.')).toBe('For every 10 Stars spent.')
    expect(text('End your turn with unspent [energy:1], gain an additional [energy:2].')).toBe(
      'End your turn with unspent Energy, gain 2 additional Energy.',
    )
  })

  it('skips Circlet and rejects unknown rarities', () => {
    expect(normalizeRelic({ ...raw, rarity_key: 'None' })).toBeNull()
    expect(() => normalizeRelic({ ...raw, rarity_key: 'Mythic' })).toThrow()
  })
})

describe('relic data', () => {
  it('has unique names and no leftover markup', () => {
    expect(new Set(allRelics.map((r) => r.name)).size).toBe(allRelics.length)
    expect(allRelics.filter((r) => /[[\]{}]/.test(r.description))).toEqual([])
  })

  it('has no doubled amounts like "10 1 Star"', () => {
    expect(allRelics.filter((r) => /\d+ (?:more |less )?\d/.test(r.description))).toEqual([])
  })

  it.each(CHARACTERS)('$name has the right starting relic', ({ id, relic }) => {
    const found = resolveRelics([relic.name], id).relics[0]
    expect(found?.rarity).toBe('Starter')
    expect(found?.description).toBe(relic.description)
  })

  it('only offers shared relics and the character’s own', () => {
    expect(new Set(relicsFor('silent').map((r) => r.character))).toEqual(
      new Set(['shared', 'silent']),
    )
    expect(resolveRelics(['Vajra', 'Burning Blood', 'Nope', 'Vajra'], 'silent')).toMatchObject({
      relics: [{ name: 'Vajra' }],
      missing: ['Burning Blood', 'Nope'],
    })
  })

  it('explains effects in relic text', () => {
    const effects = (name: string) =>
      getEffectNames(resolveRelics([name], 'silent').relics[0] ?? { description: '' })
    expect(effects('Akabeko')).toEqual(['Vigor'])
    expect(effects('Ninja Scroll')).toContain('Shiv')
  })
})

describe('guide relics', () => {
  it.each(FEATURED_DECKS)('$name lists relics its character can find', (deck) => {
    const names = deck.relics.map((r) => r.name)
    expect(names.length).toBeGreaterThanOrEqual(3)
    expect(resolveRelics(names, deck.characterId)).toMatchObject({
      relics: names.map((name) => ({ name })),
      missing: [],
    })
  })
})

describe('useRelics', () => {
  it('starts with the starting relic, unless the deck says otherwise', () => {
    const { loadRelics, exportRelics, onlyStartingRelic } = useRelics('ironclad')
    loadRelics()
    expect(exportRelics()).toEqual(['Burning Blood'])
    expect(onlyStartingRelic.value).toBe(true)
    loadRelics([])
    expect(exportRelics()).toEqual([])
    expect(onlyStartingRelic.value).toBe(false)
  })

  it('adds each relic once and removes it again', () => {
    const { loadRelics, toggleRelic, exportRelics } = useRelics('ironclad')
    loadRelics([])
    const [vajra] = resolveRelics(['Vajra'], 'ironclad').relics
    if (!vajra) throw new Error('Vajra is missing')
    toggleRelic(vajra)
    expect(exportRelics()).toEqual(['Vajra'])
    toggleRelic(vajra)
    expect(exportRelics()).toEqual([])
  })

  it('searches names and text, and filters by rarity', () => {
    const { relicSearch, relicRarity, filteredRelics } = useRelics('silent')
    relicSearch.value = 'shiv'
    expect(filteredRelics.value.map((r) => r.name)).toEqual(['Helical Dart', 'Ninja Scroll'])
    relicRarity.value = 'Shop'
    expect(filteredRelics.value.map((r) => r.name)).toEqual(['Ninja Scroll'])
  })
})
