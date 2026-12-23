<script setup lang="ts">
import CharacterIcon from '@/components/CharacterIcon.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { CHARACTERS, CHARACTER_MAP } from '@/lib/constants'
import { type SavedDeck, deleteDeck, listDecks, newDeckId, saveDeck } from '@/lib/saved-decks'
import { ref } from 'vue'

usePageTitle(() => 'My decks')

const decks = ref(listDecks())
const confirming = ref('')

const size = (deck: SavedDeck) => deck.entries.reduce((sum, e) => sum + e.count, 0)
const title = (deck: SavedDeck) =>
  deck.name || `Unnamed ${CHARACTER_MAP[deck.characterId]?.name ?? ''} deck`
const date = (deck: SavedDeck) => new Date(deck.updatedAt).toLocaleDateString()

function duplicate(deck: SavedDeck) {
  saveDeck({ ...deck, id: newDeckId(), name: `${title(deck)} (copy)`.slice(0, 60) })
  decks.value = listDecks()
}

function remove(deck: SavedDeck) {
  if (confirming.value !== deck.id) {
    confirming.value = deck.id
    return
  }
  deleteDeck(deck.id)
  confirming.value = ''
  decks.value = listDecks()
}
</script>

<template>
  <div class="page">
    <h1 class="title">My decks</h1>
    <p class="note">
      Decks are saved in this browser only. To keep one somewhere else, open it and copy its share
      link.
    </p>

    <ul v-if="decks.length" class="list">
      <li
        v-for="deck in decks"
        :key="deck.id"
        class="deck"
        :style="{ '--c': CHARACTER_MAP[deck.characterId]?.color }"
      >
        <CharacterIcon :character="deck.characterId" :size="24" />
        <RouterLink
          class="deck-link"
          :to="{
            name: 'deck-builder',
            params: { character: deck.characterId },
            query: { deck: deck.id },
          }"
        >
          <strong>{{ title(deck) }}</strong>
          <span>{{ size(deck) }} {{ size(deck) === 1 ? 'card' : 'cards' }}<template v-if="deck.relics">, {{ deck.relics.length }} {{ deck.relics.length === 1 ? 'relic' : 'relics' }}</template>, changed {{ date(deck) }}</span>
        </RouterLink>
        <button type="button" class="btn" :aria-label="`Duplicate ${title(deck)}`" @click="duplicate(deck)">
          Duplicate
        </button>
        <button
          type="button"
          class="btn btn--delete"
          :aria-label="confirming === deck.id ? `Confirm deleting ${title(deck)}` : `Delete ${title(deck)}`"
          @click="remove(deck)"
          @blur="confirming = ''"
        >
          {{ confirming === deck.id ? 'Confirm?' : 'Delete' }}
        </button>
      </li>
    </ul>
    <p v-else class="empty">No saved decks yet. Start one below, or open a guide in the builder.</p>

    <h2 class="subtitle">Start a new deck</h2>
    <div class="new">
      <RouterLink
        v-for="c in CHARACTERS"
        :key="c.id"
        class="btn"
        :to="{ name: 'deck-builder', params: { character: c.id }, query: { new: '1' } }"
      >
        <CharacterIcon :character="c.id" :size="18" />
        {{ c.name }}
      </RouterLink>
    </div>
  </div>
</template>

<style scoped>
.page {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem 1rem 6rem;
}

.title {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
}

.subtitle {
  margin: 2.5rem 0 0.75rem;
  font-family: var(--font-display);
  font-size: var(--text-lg);
}

.note,
.empty {
  margin: 0.5rem 0 1.5rem;
  color: var(--color-text-muted);
}

.list {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  list-style: none;
}

.deck {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.6rem;
  padding: 0.75rem 1rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-md);
  background: var(--color-surface-solid);
  color: var(--c);
}

.deck-link {
  display: flex;
  flex: 1 1 200px;
  flex-direction: column;
  min-width: 0;
  color: var(--color-text);
  text-decoration: none;
  overflow-wrap: anywhere;
}

.deck-link:hover strong {
  text-decoration: underline;
}

.deck-link span {
  font-size: 0.8rem;
  color: var(--color-text-muted);
}

.new {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.btn {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 2.5rem;
  padding: 0 0.9rem;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--color-text);
  font: inherit;
  font-size: 0.85rem;
  text-decoration: none;
  cursor: pointer;
}

.btn:hover {
  background: rgba(255, 255, 255, 0.08);
}

.btn--delete:hover {
  border-color: #f43f5e;
}
</style>
