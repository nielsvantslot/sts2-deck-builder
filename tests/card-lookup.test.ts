import { describe, expect, it } from 'vitest'
import { FEATURED_DECKS } from '@/data/decks'
import { compareCost, findCard, resolveEntries } from '@/lib/card-lookup'
import { CHARACTERS } from '@/lib/constants'
import { STARTER_DECKS } from '@/lib/starter-decks'

describe('findCard', () => {
  it.each(CHARACTERS)('gives $name their own Strike and Defend', ({ id, name }) => {
    expect(findCard('Strike', id)?.character).toBe(name)
    expect(findCard('Defend', id)?.character).toBe(name)
  })

  it('gives the upgraded version for titles ending in "+"', () => {
    expect(findCard('Bash+', 'ironclad')).toMatchObject({
      title: 'Bash+',
      upgraded: true,
      description: 'Deal 10 damage. Apply 3 Vulnerable.',
    })
    expect(findCard('Seven Stars+', 'regent')).toMatchObject({ energyCost: '1', starCost: '7' })
    expect(findCard('Bash', 'ironclad')?.upgraded).toBeUndefined()
  })

  it('finds colorless cards for any character', () => {
    expect(findCard('Automation', 'silent')?.character).toBe('Colorless')
  })

  it("never returns another character's card", () => {
    expect(findCard('Bash', 'silent')).toBeUndefined()
  })
})

describe('resolveEntries', () => {
  it('resolves known cards and reports the rest', () => {
    const { cards, missing } = resolveEntries(
      [
        { title: 'Strike', count: 4 },
        { title: 'Grapple', count: 2 },
      ],
      'ironclad',
    )
    expect(cards).toHaveLength(1)
    expect(cards[0]).toMatchObject({ count: 4, card: { character: 'Ironclad' } })
    expect(missing).toEqual(['Grapple'])
  })
})

describe('compareCost', () => {
  it('sorts numerically with X last', () => {
    expect(['X', '12', '2', '0'].sort(compareCost)).toEqual(['0', '2', '12', 'X'])
  })
})

describe('curated decks', () => {
  it('only reference cards that exist', () => {
    for (const deck of FEATURED_DECKS) {
      const titles = [...deck.pickups, ...(deck.removals ?? [])].map((c) => c.title)
      for (const title of titles) {
        expect(findCard(title, deck.characterId), `${deck.id}: ${title}`).toBeDefined()
      }
    }
    for (const deck of Object.values(STARTER_DECKS)) {
      for (const { title } of deck.cards) {
        expect(findCard(title, deck.characterId), `${deck.characterId}: ${title}`).toBeDefined()
      }
    }
  })
})
