import type { FeaturedDeck } from '../index'

export const toxicTempest: FeaturedDeck = {
  id: 'toxic-tempest',
  name: 'Toxic Tempest',
  character: 'Silent',
  characterId: 'silent',
  strategy:
    'Stack Poison passively with Noxious Fumes (2 Poison to ALL each turn) and Accelerant (Poison ticks an extra time). Survive with Backflip (5 Block + draw 2) and Wraith Form (2 turns of Intangible). For burst Poison, Burst + Corrosive Wave doubles it — every card drawn applies 4 Poison to ALL enemies instead of 2. Nightmare on Corrosive Wave creates 3 copies for next turn for devastating stacks. Well-Laid Plans lets you keep your whole hand between turns, so combo pieces wait until you need them. The deck plays defensively while Poison scales exponentially — Accelerant effectively doubles all Poison accumulation over the fight.',
  pickups: [
    // Core: The passive Poison engine
    { title: 'Noxious Fumes', count: 1, priority: 'core' },
    { title: 'Accelerant', count: 1, priority: 'core' },
    { title: 'Corrosive Wave', count: 1, priority: 'core' },
    { title: 'Deadly Poison', count: 2, priority: 'core' },
    // High: Burst combos and key survival
    { title: 'Burst', count: 1, priority: 'high' },
    { title: 'Nightmare', count: 1, priority: 'high' },
    { title: 'Backflip', count: 2, priority: 'high' },
    { title: 'Well-Laid Plans', count: 1, priority: 'high' },
    { title: 'Wraith Form', count: 1, priority: 'high' },
    // Situational: Extra Poison or defense, but the core handles most fights
    { title: 'Bouncing Flask', count: 1, priority: 'situational' },
    { title: 'Acrobatics', count: 1, priority: 'situational' },
    { title: 'Leg Sweep', count: 1, priority: 'situational' },
    { title: 'Blur', count: 1, priority: 'situational' },
    { title: 'Piercing Wail', count: 1, priority: 'situational' },
    { title: 'Footwork', count: 1, priority: 'situational' },
  ],
  removals: [
    {
      title: 'Strike',
      reason: 'Poison does the killing — Strikes waste energy. Remove 1–2 if you have spare gold.',
    },
  ],
  relics: [
    {
      name: 'Snecko Skull',
      reason:
        'Noxious Fumes and Corrosive Wave apply Poison many times, and this adds 1 each time.',
    },
    {
      name: 'Twisted Funnel',
      reason: 'Every enemy starts with 4 Poison, so Accelerant pays off right away.',
    },
    {
      name: 'Unsettling Lamp',
      reason:
        'Doubles your first debuff card each combat. Open with Deadly Poison for 10 Poison instead of 5.',
    },
  ],
  combos: [
    {
      name: 'Burst + Corrosive Wave',
      description:
        'Burst makes the next Skill play twice. Corrosive Wave applies 2 Poison to ALL enemies per card drawn. Doubled, every draw applies 4 Poison. Follow with Backflip (draw 2) and Acrobatics (draw 3) for 20 Poison in one turn.',
    },
    {
      name: 'Nightmare + Corrosive Wave',
      description:
        'Nightmare creates 3 copies of Corrosive Wave for next turn. Playing all 3 means every card drawn applies 6 Poison to ALL enemies. Backflip and Acrobatics then add 30 Poison. Bring extra energy, because the 3 copies cost 3 on their own.',
    },
    {
      name: 'Noxious Fumes + Accelerant',
      description:
        'Noxious Fumes passively applies 2 Poison to ALL enemies at the start of your turn. Accelerant makes Poison trigger an additional time — so Poison ticks twice per turn, effectively doubling all Poison accumulation over the fight.',
    },
    {
      name: 'Wraith Form + Poison Stall',
      description:
        "Wraith Form grants 2 Intangible (take only 1 damage per hit). Use these 2 safe turns to play Powers and stack Poison. The -1 Dexterity per turn downside doesn't matter — Poison is doing the killing, not your Attacks.",
    },
  ],
}
