import type { FeaturedDeck } from '../index'

export const shadowDancer: FeaturedDeck = {
  id: 'shadow-dancer',
  name: 'Shadow Dancer',
  character: 'Silent',
  characterId: 'silent',
  strategy:
    'Keep enemies Weak, then hit harder with Tracking (Weak enemies take 50% more damage from Attacks). Sly cards play themselves for free when you discard them during your turn: Tactician gives 1 energy and Reflex draws 2. Master Planner gives Sly to every Skill you play, so later in the fight Acrobatics can discard a Leg Sweep or Backflip and play it for free. Suppress (Innate, 3 Weak), Sucker Punch, and Leg Sweep keep Weak up. Under Tracking, Predator hits for 22 and Pounce for 21. Speedster deals 2 damage to ALL enemies whenever you draw a card on your turn, so all that draw adds up fast.',
  pickups: [
    // Core: The Sly engine and damage boost
    { title: 'Master Planner', count: 1, priority: 'core' },
    { title: 'Tracking', count: 1, priority: 'core' },
    { title: 'Reflex', count: 1, priority: 'core' },
    { title: 'Tactician', count: 1, priority: 'core' },
    // High: Key damage and Weakness enablers
    { title: 'Speedster', count: 1, priority: 'high' },
    { title: 'Leg Sweep', count: 1, priority: 'high' },
    { title: 'Predator', count: 1, priority: 'high' },
    { title: 'Sucker Punch', count: 2, priority: 'high' },
    { title: 'Backflip', count: 2, priority: 'high' },
    // Situational: Good support, but skip if deck is already tight
    { title: 'Footwork', count: 1, priority: 'situational' },
    { title: 'Well-Laid Plans', count: 1, priority: 'situational' },
    { title: 'Pounce', count: 1, priority: 'situational' },
    { title: 'Acrobatics', count: 1, priority: 'situational' },
    { title: 'Dash', count: 1, priority: 'situational' },
    { title: 'Wraith Form', count: 1, priority: 'situational' },
  ],
  removals: [
    {
      title: 'Strike',
      reason:
        'Predator and Pounce hit much harder under Tracking. Remove 1 if you have spare gold.',
    },
  ],
  relics: [
    {
      name: 'Tough Bandages',
      reason: 'Discarding is how you play your Sly cards. Now each discard also gives 3 Block.',
    },
    { name: 'Tingsha', reason: 'Each discard also deals 3 damage, on top of the free Sly card.' },
    {
      name: 'Paper Krane',
      reason: 'You keep enemies Weak anyway. This lowers their damage by 40% instead of 25%.',
    },
  ],
  combos: [
    {
      name: 'Tracking + Permanent Weak',
      description:
        'Tracking makes Weak enemies take 50% more damage from Attacks. Suppress (Innate, 3 Weak at start) + Sucker Punch (1 Weak, 1 energy) + Leg Sweep (2 Weak, 2 energy) keep enemies Weak. Predator goes from 15 damage to 22, and Pounce from 14 to 21.',
    },
    {
      name: 'Master Planner + Sly Skills',
      description:
        'Master Planner gives Sly to every Skill you play. The next time you discard that Skill during your turn, it plays for free. Acrobatics (draw 3, discard 1) is your trigger: discard Leg Sweep and you get 2 Weak and 11 Block without paying its 2 energy.',
    },
    {
      name: 'Tactician + Reflex Sly Engine',
      description:
        'Tactician (gain 1 energy) and Reflex (draw 2) already have Sly. They cost 3 to play from hand, so discard them instead. Acrobatics or your starter Survivor plays either one for free.',
    },
    {
      name: 'Speedster Passive Damage',
      description:
        'Speedster deals 2 damage to ALL enemies whenever you draw a card during your turn. Backflip (draw 2), Acrobatics (draw 3), and Reflex (draw 2) together trigger it 7 times for 14 AoE damage. Cards drawn on your turn also help you find the next draw card.',
    },
  ],
}
