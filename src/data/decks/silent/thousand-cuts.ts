import type { FeaturedDeck } from '../index'

export const thousandCuts: FeaturedDeck = {
  id: 'thousand-cuts',
  name: 'Death by a Thousand Cuts',
  character: 'Silent',
  characterId: 'silent',
  strategy:
    "Flood the board with 0-cost Shivs, then amplify them. Spend 1–2 energy on generators (Blade Dance: 3 Shivs, Cloak and Dagger: Block + Shiv), then play all Shivs for free. Accuracy stacks +4 damage per Shiv permanently — with two copies that's +8. Fan of Knives makes every Shiv hit ALL enemies. Blade of Ink adds 2 Inky Shivs, which also apply 1 Weak each. Shivs Exhaust after use, so Knife Trap replays them all for a second burst. A focused deck draws generators and payoffs more often, but don't overspend on removals — prioritize picking up core Shiv cards first.",
  pickups: [
    // Core: The deck doesn't function without these
    { title: 'Accuracy', count: 2, priority: 'core' },
    { title: 'Blade Dance', count: 2, priority: 'core' },
    { title: 'Cloak and Dagger', count: 2, priority: 'core' },
    { title: 'Afterimage', count: 2, priority: 'core' },
    // High: Major power spikes, take whenever offered
    { title: 'Phantom Blades', count: 1, priority: 'high' },
    { title: 'Fan of Knives', count: 1, priority: 'high' },
    { title: 'Blade of Ink', count: 1, priority: 'high' },
    { title: 'Knife Trap', count: 1, priority: 'high' },
    { title: 'Finisher', count: 1, priority: 'high' },
    { title: 'Infinite Blades', count: 1, priority: 'high' },
    // Situational: Great support, but skip if deck is already tight
    { title: 'Burst', count: 1, priority: 'situational' },
    { title: 'Adrenaline', count: 1, priority: 'situational' },
    { title: 'Backflip', count: 1, priority: 'situational' },
  ],
  removals: [
    {
      title: 'Strike',
      reason:
        '1 energy for 6 damage is poor when Shivs deal 8+ for free with Accuracy. Remove 1–2 if you have spare gold.',
    },
    {
      title: 'Defend',
      reason:
        'Lower priority — Cloak and Dagger replaces the Block role. Consider removing 1 if the opportunity arises.',
    },
  ],
  relics: [
    { name: 'Ninja Scroll', reason: 'Three free Shivs at the start of every combat.' },
    {
      name: 'Shuriken',
      reason:
        'Shivs are Attacks, so three in a turn give 1 Strength, which makes the later ones hit harder.',
    },
    {
      name: 'Helical Dart',
      reason:
        'Each Shiv gives 1 Dexterity for the turn. Play them before Backflip or Cloak and Dagger.',
    },
  ],
  combos: [
    {
      name: 'Fan of Knives + Shiv Generators',
      description:
        'Fan of Knives (2 energy Power): Shivs now hit ALL enemies, and immediately adds 4 Shivs to your hand. Once active, every Blade Dance, Cloak and Dagger, and Infinite Blades Shiv becomes AoE. With Accuracy (+4 per Shiv), each Shiv deals 8 damage to ALL enemies.',
    },
    {
      name: 'Knife Trap + Exhausted Shivs',
      description:
        'Shivs Exhaust after being played. Knife Trap (2 energy) replays every Shiv sitting in your Exhaust Pile. After playing 6+ Shivs over a few turns, Knife Trap fires them all again — a massive burst that benefits from Accuracy. Timing it right can deal 50+ damage in one card.',
    },
    {
      name: 'Blade of Ink + Shiv Storm',
      description:
        'Blade of Ink (1 energy) adds 2 Inky Shivs that each apply 1 Weak, so you attack and defend at once. Add Blade Dance for 5 Shivs in one turn, then end with Finisher: 6 damage per Attack already played = 30 damage.',
    },
    {
      name: 'Accuracy + Phantom Blades',
      description:
        "Accuracy (+4 Shiv damage, permanent Power) and Phantom Blades (+9 to first Shiv each turn + all Shivs gain Retain). Combined: first Shiv = 4+4+9 = 17 damage. Remaining Shivs = 8 each. With Phantom Blades' Retain, unplayed Shivs stay in hand for next turn.",
    },
    {
      name: 'Burst + Blade Dance',
      description:
        "Burst doubles the next Skill played. Blade Dance doubled: 6 Shivs instead of 3 for just 1 energy. That's 6 free Attacks feeding Finisher (36 damage). Burst + Cloak and Dagger gives 12 Block + 2 Shivs for defensive turns.",
    },
  ],
}
