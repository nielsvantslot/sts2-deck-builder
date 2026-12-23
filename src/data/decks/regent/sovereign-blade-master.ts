import type { FeaturedDeck } from '../index'

export const sovereignBladeMaster: FeaturedDeck = {
  id: 'sovereign-blade-master',
  name: 'Sovereign Blade Master',
  character: 'Regent',
  characterId: 'regent',
  strategy:
    'Forge the Sovereign Blade until it ends fights on its own. The Smith (1 energy + 4 Stars, 30 Forge) is the biggest single boost. Furnace (1 energy Power) adds 5 Forge every turn. Spoils of Battle (1 energy, 6 Forge + draw 2) and Refine Blade (1 energy, 8 Forge + 1 energy next turn) keep the Blade growing without slowing you down. Sword Sage (2 energy Power) gives the Blade Replay 1, so it plays twice. Seeking Edge (1 energy, Forge 7) makes it hit ALL enemies. Conqueror (1 energy) doubles Blade damage against one enemy for the turn. Parry (1 energy Power) adds 10 Block to the Blade. You start combat with 3 Stars, so one Venerate or Glow is enough to pay for The Smith.',
  pickups: [
    // Core: Forge scaling and the Blade's power multipliers
    { title: 'Sword Sage', count: 1, priority: 'core' },
    { title: 'Furnace', count: 1, priority: 'core' },
    { title: 'The Smith', count: 1, priority: 'core' },
    { title: 'Spoils of Battle', count: 2, priority: 'core' },
    // High: Blade enhancement and burst
    { title: 'Seeking Edge', count: 1, priority: 'high' },
    { title: 'Parry', count: 1, priority: 'high' },
    { title: 'Conqueror', count: 1, priority: 'high' },
    { title: 'Refine Blade', count: 1, priority: 'high' },
    // Situational: Utility and defensive support
    { title: 'Summon Forth', count: 1, priority: 'situational' },
    { title: 'Bulwark', count: 1, priority: 'situational' },
    { title: 'Beat into Shape', count: 1, priority: 'situational' },
    { title: 'Glow', count: 1, priority: 'situational' },
    { title: 'Cloak of Stars', count: 1, priority: 'situational' },
    { title: 'Patter', count: 1, priority: 'situational' },
  ],
  removals: [
    {
      title: 'Strike',
      reason: 'Sovereign Blade replaces all your damage needs. Remove 1 if you have spare gold.',
    },
  ],
  relics: [
    {
      name: 'Fencing Manual',
      reason: 'Forges 10 at the start of combat and puts Sovereign Blade in your Hand.',
    },
    {
      name: 'Lunar Pastry',
      reason: 'A Star every turn helps you reach the 4 you need for The Smith.',
    },
    {
      name: 'Pen Nib',
      reason: 'Every 10th Attack deals double damage. Try to make that one Sovereign Blade.',
    },
  ],
  combos: [
    {
      name: 'The Smith + Furnace Forge Rush',
      description:
        'The Smith gives 30 Forge at once for 1 energy and 4 Stars. Furnace adds 5 every turn, Spoils of Battle adds 6 and draws 2, and Refine Blade adds 8. Each point of Forge is +1 damage on a Blade that starts at 10, so 50+ damage within 3 turns is realistic.',
    },
    {
      name: 'Sword Sage + Seeking Edge',
      description:
        'Sword Sage gives the Blade Replay 1, so it plays a second time. Seeking Edge makes it hit ALL enemies. A 50-damage Blade then deals 100 damage to every enemy for its usual 2 energy.',
    },
    {
      name: 'Conqueror Double Damage',
      description:
        "Conqueror (1 energy): Forge 3, and the Blade deals double damage to that enemy this turn. A 50-damage Blade with Sword Sage hits for 100 twice = 200 damage, all for 3 energy. If the Blade isn't in your hand, Summon Forth fetches it from anywhere.",
    },
    {
      name: 'Parry Defense',
      description:
        "Parry (1 energy Power) adds 10 Block to the Blade, so your main attack also defends you. Patter (8 Block + 2 Vigor) and Bulwark (12 Block + 10 Forge) cover the turns when you're still building up.",
    },
  ],
}
