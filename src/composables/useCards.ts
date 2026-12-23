import allCards from '@/data/cards.json'
import { compareCost, upgradeCard } from '@/lib/card-lookup'
import { getEffectNames, getEffectOptions } from '@/lib/effects'
import type { Card } from '@/lib/types'
import { computed, ref, watch } from 'vue'

export type SortField = 'name' | 'cost' | 'type' | 'rarity'

const RARITY_ORDER: Record<string, number> = {
  Starter: 0,
  Common: 1,
  Uncommon: 2,
  Rare: 3,
  Ancient: 4,
}

export function useCards(characterId: string) {
  const searchQuery = ref('')
  const typeFilter = ref<string>('')
  const rarityFilter = ref<string>('')
  const costFilter = ref<string>('')
  const effectFilter = ref<string>('')
  const sortBy = ref<SortField>('name')

  const characterName = characterId.charAt(0).toUpperCase() + characterId.slice(1)

  const showUpgraded = ref(false)
  const baseCards = (allCards as Card[]).filter(
    (c) => c.character === characterName || c.character === 'Colorless',
  )
  const characterCards = computed(() =>
    showUpgraded.value ? baseCards.map(upgradeCard) : baseCards,
  )

  const availableCosts = computed(() =>
    [...new Set(characterCards.value.map((c) => c.energyCost))].sort(compareCost),
  )

  const effectOptions = computed(() => getEffectOptions(characterCards.value))

  // Upgrading can remove the cost or effect that was being filtered on.
  watch(showUpgraded, () => {
    if (!availableCosts.value.includes(costFilter.value)) costFilter.value = ''
    if (!effectOptions.value.some((g) => g.names.includes(effectFilter.value))) {
      effectFilter.value = ''
    }
  })

  const filteredCards = computed(() => {
    let cards = characterCards.value

    if (searchQuery.value) {
      const q = searchQuery.value.toLowerCase()
      cards = cards.filter(
        (c) => c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q),
      )
    }

    if (typeFilter.value) {
      cards = cards.filter((c) => c.type === typeFilter.value)
    }

    if (rarityFilter.value) {
      cards = cards.filter((c) => c.rarity === rarityFilter.value)
    }

    if (costFilter.value) {
      cards = cards.filter((c) => c.energyCost === costFilter.value)
    }

    if (effectFilter.value) {
      cards = cards.filter((c) => getEffectNames(c).includes(effectFilter.value))
    }

    return cards.slice().sort((a, b) => {
      switch (sortBy.value) {
        case 'cost':
          return compareCost(a.energyCost, b.energyCost) || a.title.localeCompare(b.title)
        case 'type':
          return a.type.localeCompare(b.type) || a.title.localeCompare(b.title)
        case 'rarity':
          return (
            (RARITY_ORDER[a.rarity] ?? 9) - (RARITY_ORDER[b.rarity] ?? 9) ||
            a.title.localeCompare(b.title)
          )
        default:
          return a.title.localeCompare(b.title)
      }
    })
  })

  function clearFilters() {
    searchQuery.value = ''
    typeFilter.value = ''
    rarityFilter.value = ''
    costFilter.value = ''
    effectFilter.value = ''
  }

  return {
    searchQuery,
    typeFilter,
    rarityFilter,
    costFilter,
    effectFilter,
    sortBy,
    showUpgraded,
    characterCards,
    availableCosts,
    effectOptions,
    filteredCards,
    clearFilters,
  }
}
