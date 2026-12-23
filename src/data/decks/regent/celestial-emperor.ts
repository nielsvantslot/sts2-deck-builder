import type { FeaturedDeck } from '../index'

export const celestialEmperor: FeaturedDeck = {
  id: 'celestial-emperor',
  name: 'Celestial Emperor',
  character: 'Regent',
  characterId: 'regent',
  strategy:
    'Turn Stars into constant AoE damage. Black Hole (1 energy Power) deals 3 damage to ALL enemies whenever you gain or spend Stars. The Sealed Throne (1 energy + 3 Stars) gives 1 Star every time you play a card, so with Black Hole out every card you play also hits the whole room. Genesis (2 energy Power) adds 2 Stars at the start of each turn. Spend the surplus on Cloak of Stars (1 Star, 7 Block) and Alignment (2 Stars, gain 2 energy), which trigger Black Hole again. Orbit (2 energy Power) refunds 1 energy for every 4 you spend. Finish with Heavenly Drill (X energy): 8 damage X times, and X doubles at 4 or more.',
  pickups: [
    // Core: The Star engine and its damage converter
    { title: 'The Sealed Throne', count: 1, priority: 'core' },
    { title: 'Black Hole', count: 1, priority: 'core' },
    { title: 'Genesis', count: 1, priority: 'core' },
    { title: 'Glow', count: 2, priority: 'core' },
    // High: Energy, Star spenders, and the finisher
    { title: 'Heavenly Drill', count: 1, priority: 'high' },
    { title: 'Orbit', count: 1, priority: 'high' },
    { title: 'Venerate', count: 2, priority: 'high' },
    { title: 'Cloak of Stars', count: 2, priority: 'high' },
    { title: 'Alignment', count: 1, priority: 'high' },
    // Situational: Extra Star generation and draw
    { title: 'Hidden Cache', count: 1, priority: 'situational' },
    { title: 'Pale Blue Dot', count: 1, priority: 'situational' },
    { title: 'Royal Gamble', count: 1, priority: 'situational' },
  ],
  removals: [
    {
      title: 'Strike',
      reason: 'Black Hole and Heavenly Drill handle damage. Remove 1 if you have spare gold.',
    },
  ],
  relics: [
    { name: 'Lunar Pastry', reason: 'The Star you gain each turn also triggers Black Hole.' },
    {
      name: 'Mini Regent',
      reason:
        'You spend Stars almost every turn, and the Strength counts on every hit of Heavenly Drill.',
    },
    { name: 'Galactic Dust', reason: 'Pays you back 10 Block for every 10 Stars you spend.' },
  ],
  combos: [
    {
      name: 'The Sealed Throne + Black Hole',
      description:
        'The Sealed Throne gives 1 Star whenever you play a card, and Black Hole deals 3 damage to ALL enemies whenever you gain Stars. Play 5 cards in a turn and that is 15 AoE damage on top of what the cards do.',
    },
    {
      name: 'Alignment + Heavenly Drill',
      description:
        'Heavenly Drill deals 8 damage X times and doubles X at 4 or more. Start with 3 energy, play Alignment (0 energy, 2 Stars) to reach 5, then Heavenly Drill hits 10 times for 80 damage.',
    },
    {
      name: 'Star Spenders as Triggers',
      description:
        'Black Hole also triggers when you spend Stars. Cloak of Stars (0 energy, 1 Star) gives 7 Block and sets it off. With The Sealed Throne active you get the Star straight back, which sets it off again.',
    },
    {
      name: 'Orbit + Pale Blue Dot',
      description:
        'Orbit refunds 1 energy for every 4 you spend. Pale Blue Dot draws an extra card next turn if you played 5 or more this turn. Together they keep the card count high, which is what The Sealed Throne wants.',
    },
  ],
}
