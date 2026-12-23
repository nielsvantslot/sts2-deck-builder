import allCards from '@/data/cards.json'
import { findCard } from '@/lib/card-lookup'
import { countEffects, getEffectNames, getEffectOptions } from '@/lib/effects'
import type { Card } from '@/lib/types'
import { describe, expect, it } from 'vitest'

const names = (title: string, character: string) => {
  const card = findCard(title, character)
  if (!card) throw new Error(`No such card: ${title}`)
  return getEffectNames(card)
}

describe('getEffectNames', () => {
  it.each([
    ['Bash', 'ironclad', ['Vulnerable']],
    ['Strike', 'ironclad', []],
    ['Offering', 'ironclad', ['Energy', 'Card draw', 'Exhaust']],
    ['Tactician', 'silent', ['Energy', 'Sly']],
    ['Blade Dance', 'silent', ['Exhaust', 'Shiv']],
    ['Blade of Ink', 'silent', ['Inky', 'Shiv']],
    ['Glacier', 'defect', ['Block', 'Channel', 'Frost']],
    ['Convergence', 'regent', ['Energy', 'Stars', 'Retain']],
    ['Crash Landing', 'regent', ['Debris']],
  ])('%s', (title, character, expected) => {
    expect(names(title, character)).toEqual(expected)
  })

  it('recognises open-ended card draw', () => {
    expect(getEffectNames({ description: 'Draw cards until your Hand is full.' })).toEqual([
      'Card draw',
    ])
  })

  it('does not treat draw triggers or the Draw Pile as card draw', () => {
    expect(names('Corrosive Wave', 'silent')).not.toContain('Card draw')
    expect(names('Headbutt', 'ironclad')).not.toContain('Card draw')
  })

  it('does not treat spending or costs as gaining energy', () => {
    expect(names("Banshee's Cry", 'necrobinder')).not.toContain('Energy')
    expect(names('Danse Macabre', 'necrobinder')).not.toContain('Energy')
  })
})

describe('countEffects', () => {
  it('counts copies and sorts by most common', () => {
    const entry = (title: string, count: number) => ({
      card: findCard(title, 'ironclad') as Card,
      count,
    })
    expect(countEffects([entry('Bash', 1), entry('Defend', 4)])).toEqual([
      { name: 'Block', count: 4 },
      { name: 'Vulnerable', count: 1 },
    ])
  })
})

describe('getEffectOptions', () => {
  it('only offers effects the cards have', () => {
    const cards = (allCards as Card[]).filter((c) => c.character === 'Ironclad')
    const options = getEffectOptions(cards).flatMap((g) => g.names)
    expect(options).toContain('Vulnerable')
    expect(options).not.toContain('Poison')
  })
})
