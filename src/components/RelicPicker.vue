<script setup lang="ts">
import RelicTile from '@/components/RelicTile.vue'
import { RELIC_RARITIES } from '@/lib/relics'
import type { Relic } from '@/lib/types'

const search = defineModel<string>('search', { default: '' })
const rarity = defineModel<string>('rarity', { default: '' })

defineProps<{ relics: Relic[]; hasRelic: (relic: Relic) => boolean }>()
const emit = defineEmits<{ toggle: [relic: Relic]; clear: [] }>()
</script>

<template>
  <div class="filters">
    <input
      v-model="search"
      type="search"
      class="field field--search"
      placeholder="Search relics..."
      aria-label="Search relics"
    />
    <select v-model="rarity" class="field" aria-label="Filter relics by rarity">
      <option value="">All Rarities</option>
      <option v-for="r in RELIC_RARITIES" :key="r" :value="r">{{ r }}</option>
    </select>
    <button type="button" class="field field--reset" @click="emit('clear')">Reset</button>
  </div>
  <p class="count" aria-live="polite">
    {{ relics.length }} {{ relics.length === 1 ? 'relic' : 'relics' }}
  </p>
  <p v-if="!relics.length" class="count">Nothing matches. Try another word or reset the filters.</p>
  <ul class="grid">
    <li v-for="relic in relics" :key="relic.name">
      <RelicTile :relic="relic" :selected="hasRelic(relic)">
        <button
          type="button"
          class="toggle"
          :class="{ on: hasRelic(relic) }"
          :aria-label="`${hasRelic(relic) ? 'Remove' : 'Add'} ${relic.name}`"
          @click="emit('toggle', relic)"
        >
          {{ hasRelic(relic) ? '\u2212' : '+' }}
        </button>
      </RelicTile>
    </li>
  </ul>
</template>

<style scoped>
.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  padding: 1rem 1.25rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-xl);
  background: rgba(255, 255, 255, 0.02);
}

.field {
  min-height: 2.4rem;
  padding: 0 0.9rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-pill);
  background: #0c0b12;
  color: var(--color-text);
  font: inherit;
  font-size: var(--text-sm);
}

.field--search {
  flex: 1 1 200px;
  min-width: 0;
}

.field--reset {
  cursor: pointer;
}

.count {
  margin: 0;
  font-size: var(--text-xs);
  color: var(--color-text-dim);
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(300px, 100%), 1fr));
  gap: 0.75rem;
  list-style: none;
}

.grid > li,
.grid :deep(.relic) {
  height: 100%;
}

.toggle {
  flex-shrink: 0;
  width: 2.75rem;
  height: 2.75rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  background: transparent;
  color: var(--color-text);
  font-size: 1.3rem;
  line-height: 1;
  cursor: pointer;
}

.toggle:hover,
.toggle.on {
  border-color: var(--color-accent);
  background: var(--color-accent-soft);
}
</style>
