export type CardType = 'Attack' | 'Skill' | 'Power'

export type Rarity = 'Common' | 'Uncommon' | 'Rare' | 'Starter' | 'Ancient'

export interface Card {
  title: string
  description: string
  character: string
  type: CardType
  energyCost: string
  /** Regent only: Stars paid on top of energy. */
  starCost?: string
  rarity: Rarity
  /** What changes when the card is upgraded. */
  upgrade: { description?: string; energyCost?: string }
  /** Set on the upgraded version, whose title ends in "+". */
  upgraded?: true
}

/** A card that other cards create in combat, like Shiv or Burn. Can't be added to a deck. */
export interface CreatedCard {
  title: string
  description: string
  type: 'Attack' | 'Skill' | 'Power' | 'Status'
  /** Missing for unplayable cards. */
  energyCost?: string
}

export type RelicRarity = 'Starter' | 'Common' | 'Uncommon' | 'Rare' | 'Shop' | 'Ancient' | 'Event'

export interface Relic {
  name: string
  description: string
  rarity: RelicRarity
  /** Character id, or "shared" for relics anyone can find. */
  character: string
  /** File name of the icon, without extension. */
  icon: string
}

export interface Potion {
  name: string
  description: string
  character?: string
  rarity: string
}

export interface DataMeta {
  lastFetched: string
  sourceUrl: string
  cardCount: number
  relicCount: number
}
