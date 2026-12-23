import { relicsFor, resolveRelics, startingRelic } from '@/lib/relics'
import type { Relic } from '@/lib/types'
import { computed, ref } from 'vue'

/** The relics in a deck, plus the searchable list to pick from. */
export function useRelics(characterId: string) {
  const available = relicsFor(characterId)
  const relicSearch = ref('')
  const relicRarity = ref('')
  const deckRelics = ref<Relic[]>([])

  const filteredRelics = computed(() => {
    const query = relicSearch.value.trim().toLowerCase()
    return available.filter(
      (r) =>
        (!relicRarity.value || r.rarity === relicRarity.value) &&
        (!query || `${r.name} ${r.description}`.toLowerCase().includes(query)),
    )
  })

  const hasRelic = (relic: Relic) => deckRelics.value.some((r) => r.name === relic.name)

  function toggleRelic(relic: Relic) {
    deckRelics.value = hasRelic(relic)
      ? deckRelics.value.filter((r) => r.name !== relic.name)
      : [...deckRelics.value, relic]
  }

  /** Decks that don't mention relics get the starting relic. */
  function loadRelics(names: string[] = startingRelic(characterId)) {
    deckRelics.value = resolveRelics(names, characterId).relics
  }

  const exportRelics = () => deckRelics.value.map((r) => r.name)

  const onlyStartingRelic = computed(
    () => exportRelics().join() === startingRelic(characterId).join(),
  )

  function clearRelicFilters() {
    relicSearch.value = ''
    relicRarity.value = ''
  }

  return {
    relicSearch,
    relicRarity,
    deckRelics,
    filteredRelics,
    onlyStartingRelic,
    hasRelic,
    toggleRelic,
    loadRelics,
    exportRelics,
    clearRelicFilters,
  }
}
