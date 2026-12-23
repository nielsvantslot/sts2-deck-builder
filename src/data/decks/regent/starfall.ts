import type { FeaturedDeck } from '../index'

export const starfall: FeaturedDeck = {
  id: 'starfall',
  name: 'Starfall',
  character: 'Regent',
  characterId: 'regent',
  strategy:
    'Save up Stars, then wipe the room with Seven Stars (2 energy + 7 Stars): 7 damage to ALL enemies, 7 times. Every point of Strength adds 7 damage to it. You start combat with 3 Stars, so Venerate (2 Stars), Glow (1 Star + draw), and Genesis (2 Stars every turn) get you to 7 quickly. Monologue (0 energy) gives 1 Strength for every card you play that turn, so play it first and Seven Stars last. Crash Landing (1 energy, 21 AoE) is your Star-free damage, but it fills your hand with Debris, so play it at the end of the turn. Dying Star (3 Stars) deals 9 AoE and takes 9 Strength off every enemy for the turn. Defend with Patter (8 Block + 2 Vigor) and Cloak of Stars (1 Star, 7 Block).',
  pickups: [
    // Core: The AoE payoff and the Stars to pay for it
    { title: 'Seven Stars', count: 2, priority: 'core' },
    { title: 'Genesis', count: 1, priority: 'core' },
    { title: 'Crash Landing', count: 1, priority: 'core' },
    // High: Burst Strength, Stars, and protection
    { title: 'Monologue', count: 2, priority: 'high' },
    { title: 'Venerate', count: 1, priority: 'high' },
    { title: 'Glow', count: 1, priority: 'high' },
    { title: 'Dying Star', count: 2, priority: 'high' },
    { title: "Monarch's Gaze", count: 1, priority: 'high' },
    // Situational: Extra Strength and defense
    { title: 'Resonance', count: 1, priority: 'situational' },
    { title: 'Patter', count: 2, priority: 'situational' },
    { title: 'Cloak of Stars', count: 2, priority: 'situational' },
  ],
  removals: [
    {
      title: 'Defend',
      reason:
        'The deck wins fast through damage — Patter handles Block better. Consider removing 1 if the opportunity arises.',
    },
  ],
  relics: [
    {
      name: 'Lunar Pastry',
      reason: 'One more Star each turn gets you to the 7 for Seven Stars sooner.',
    },
    {
      name: 'Vajra',
      reason: '1 Strength from the start adds 7 damage per enemy to every Seven Stars.',
    },
    {
      name: 'Mini Regent',
      reason:
        'Spend a Star early in the turn, on Cloak of Stars for example, and Seven Stars gets the Strength.',
    },
  ],
  combos: [
    {
      name: 'Genesis + Seven Stars',
      description:
        'Genesis gives 2 Stars at the start of every turn. With the 3 Stars you start with, you can fire the first Seven Stars (49 damage to ALL enemies) after two turns of Genesis, and sooner with Venerate or Glow.',
    },
    {
      name: 'Monologue Burst Turn',
      description:
        'Monologue (0 energy): gain 1 Strength this turn whenever you play a card. Follow it with 3 cheap cards, then Seven Stars. At +3 Strength it deals 10 × 7 = 70 damage to ALL enemies.',
    },
    {
      name: 'Dying Star Safety Turn',
      description:
        "Dying Star (1 energy + 3 Stars) deals 9 damage to ALL enemies and takes 9 Strength from each of them for the turn. Use it when a group is about to hit hard. It's Ethereal, so it Exhausts if you leave it in your hand.",
    },
    {
      name: 'Crash Landing Clean-up',
      description:
        "Crash Landing deals 21 damage to ALL enemies for 1 energy and no Stars, then fills your hand with Debris. Play it as your last card so the Debris doesn't get in the way.",
    },
  ],
}
