import allCards from '@/data/cards.json'
import { FEATURED_DECKS } from '@/data/decks'
import allRelics from '@/data/relics.json'
import { cardsFor } from '@/lib/card-lookup'
import { type EncodedDeck, decodeDeck, encodeDeck } from '@/lib/deck-code'
import { guideTarget } from '@/lib/guides'
import { emptyPlan, setAlternatives, setPriority } from '@/lib/plan'
import { quickSearch } from '@/lib/quick-search'
import { betterFit, judge, progress, targetItems } from '@/lib/run-match'
import { changeCount, getRun, saveRun, startRun } from '@/lib/runs'
import { STARTER_DECKS } from '@/lib/starter-decks'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const guide = (id: string) => {
  const found = FEATURED_DECKS.find((d) => d.id === id)
  if (!found) throw new Error(`No guide ${id}`)
  return guideTarget(found)
}
const starter = (id: string) => STARTER_DECKS[id]?.cards ?? []
const holding = (target: EncodedDeck, extra: string[] = [], characterId = 'ironclad') => ({
  characterId,
  target,
  entries: extra.reduce((e, t) => changeCount(e, t, 1), [...starter(characterId)]),
  relics: [] as string[],
})

describe('build plan in deck codes', () => {
  const entries = [
    { title: 'Bash+', count: 1 },
    { title: 'Anger', count: 2 },
  ]

  it('survives a round trip', () => {
    let plan = setPriority(emptyPlan(), 'Bash+', 'core')
    plan = setPriority(plan, 'Vajra', 'optional')
    plan = setAlternatives(plan, 'Anger', ['Twin Strike+', 'Anger', 'Headbutt', 'Cleave'])
    plan.note = 'Hit things.'
    expect(decodeDeck(encodeDeck(entries, 'A', ['Vajra'], plan))?.plan).toEqual({
      priorities: { Bash: 'core', Vajra: 'optional' },
      alternatives: { Anger: ['Twin Strike', 'Headbutt'] },
      note: 'Hit things.',
    })
  })

  it('adds nothing for an empty plan, or for cards no longer in the deck', () => {
    const gone = setPriority(emptyPlan(), 'Barricade', 'core')
    expect(encodeDeck(entries, 'A', [], gone)).toBe(encodeDeck(entries, 'A', []))
    expect(encodeDeck(entries, '', undefined, emptyPlan())).toBe(encodeDeck(entries))
  })

  it('needs card and relic names to differ, because they share one list', () => {
    const titles = new Set(allCards.map((c) => c.title))
    expect(allRelics.filter((r) => titles.has(r.name))).toEqual([])
  })
})

describe('comparing a run with its build', () => {
  const target = guide('corruption-engine')

  it('starts with nothing found and no starter cards listed', () => {
    const items = targetItems(holding(target))
    expect(progress(items, 'core').have).toBe(0)
    expect(items.map((i) => i.title)).not.toContain('Strike')
    expect(items.map((i) => i.title)).not.toContain('Burning Blood')
    expect(items[0]?.priority).toBe('core')
  })

  it('judges offered cards, counting upgraded copies', () => {
    const items = targetItems(holding(target, ['Feel No Pain+', 'Corruption']))
    expect(judge(items, 'Feel No Pain')).toMatchObject({ kind: 'needed', have: 1, want: 2 })
    expect(judge(items, 'Corruption')).toMatchObject({ kind: 'enough', have: 1, want: 1 })
    expect(judge(items, 'Anger')).toEqual({ kind: 'none' })
  })

  it('counts a card twice in a guide that adds copies of a starter card', () => {
    const venerate = targetItems(holding(guide('starfall'), [], 'regent')).find(
      (i) => i.title === 'Venerate',
    )
    expect(venerate).toMatchObject({ have: 1, want: 2, start: 1 })
  })

  it('lets a spare copy replace a missing card, but only once', () => {
    const build: EncodedDeck = {
      entries: [
        { title: 'Barricade', count: 1 },
        { title: 'Impervious', count: 1 },
        { title: 'Anger', count: 1 },
      ],
      plan: ['Barricade', 'Impervious'].reduce(
        (p, t) => setAlternatives(p, t, ['Anger']),
        emptyPlan(),
      ),
    }
    const have = (cards: string[]) =>
      targetItems(holding(build, cards)).reduce((sum, i) => sum + i.have, 0)
    expect(judge(targetItems(holding(build, ['Anger'])), 'Anger')).toMatchObject({
      kind: 'replacement',
      replaces: 'Barricade',
    })
    expect(have(['Anger'])).toBe(1)
    expect(have(['Anger', 'Anger'])).toBe(2)
    expect(have(['Anger', 'Anger', 'Anger', 'Anger'])).toBe(3)
  })

  it('suggests another guide only when it fits clearly better', () => {
    const guides = FEATURED_DECKS.map(guideTarget)
    expect(betterFit(holding(target), guides)).toBeNull()
    expect(betterFit(holding(target, ['Barricade']), guides)).toBeNull()
    expect(betterFit(holding(target, ['Barricade', 'Body Slam', 'Unmovable']), guides)?.name).toBe(
      'Iron Fortress',
    )
    expect(
      betterFit(holding(target, ['Barricade', 'Body Slam', 'Corruption', 'Dark Embrace']), guides),
    ).toBeNull()
  })

  it.each(FEATURED_DECKS)('$name can be completed', (deck) => {
    const goal = guideTarget(deck)
    const items = targetItems({
      characterId: deck.characterId,
      target: goal,
      entries: goal.entries,
      relics: goal.relics ?? [],
    })
    expect(items.length).toBeGreaterThan(5)
    expect(items.filter((i) => i.have < i.want)).toEqual([])
  })
})

describe('quick search', () => {
  const titles = cardsFor('ironclad').map((c) => c.title)

  it('finds cards by the start of any word', () => {
    expect(quickSearch(titles, 'fee')).toEqual(['Feed', 'Feel No Pain'])
    expect(quickSearch(titles, 'no pain')).toContain('Feel No Pain')
    expect(quickSearch(titles, '  ')).toEqual([])
  })

  it('puts wanted cards first among equal matches', () => {
    expect(quickSearch(['Bark', 'Barn', 'Barricade'], 'ba', new Set(['Barricade']))[0]).toBe(
      'Barricade',
    )
  })

  it.each(Object.keys(STARTER_DECKS))('finds every %s card with three letters', (id) => {
    const names = cardsFor(id).map((c) => c.title)
    const missed = names.filter(
      (n) => !quickSearch(names, n.replace(/['’.]/g, '').slice(0, 3)).includes(n),
    )
    expect(missed).toEqual([])
  })
})

describe('runs', () => {
  let store: Map<string, string>
  beforeEach(() => {
    store = new Map()
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
    })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('starts with the starter deck and reads back what was saved', () => {
    const id = startRun('silent', guide('thousand-cuts'))
    const run = id ? getRun(id) : null
    if (!run) throw new Error('Run was not saved')
    expect(run).toMatchObject({
      entries: starter('silent'),
      relics: ['Ring of the Snake'],
      result: 'active',
    })
    expect(run.target.plan?.priorities.Accuracy).toBe('core')
    saveRun({ ...run, entries: changeCount(run.entries, 'Accuracy+', 1), result: 'won' })
    expect(getRun(run.id)).toMatchObject({ result: 'won' })
    expect(getRun(run.id)?.entries).toContainEqual({ title: 'Accuracy+', count: 1 })
  })

  it('returns null when storage is blocked', () => {
    vi.stubGlobal('localStorage', undefined)
    expect(startRun('silent', guide('thousand-cuts'))).toBeNull()
  })

  it('changes counts without touching the original', () => {
    const entries = [{ title: 'Bash', count: 1 }]
    expect(changeCount(entries, 'Bash', -1)).toEqual([])
    expect(changeCount(entries, 'Bash', 1)).toEqual([{ title: 'Bash', count: 2 }])
    expect(changeCount(entries, 'Anger', -1)).toEqual(entries)
    expect(entries).toEqual([{ title: 'Bash', count: 1 }])
  })
})
