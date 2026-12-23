<script setup lang="ts">
import CardFilters from '@/components/CardFilters.vue'
import CardList from '@/components/CardList.vue'
import CharacterIcon from '@/components/CharacterIcon.vue'
import DeckPanel from '@/components/DeckPanel.vue'
import RelicPicker from '@/components/RelicPicker.vue'
import { useCards } from '@/composables/useCards'
import { useDeck } from '@/composables/useDeck'
import { usePageTitle } from '@/composables/usePageTitle'
import { useRelics } from '@/composables/useRelics'
import { cardsFor, resolveEntries } from '@/lib/card-lookup'
import { CHARACTER_MAP } from '@/lib/constants'
import { type EncodedDeck, decodeDeck, encodeDeck } from '@/lib/deck-code'
import { emptyPlan } from '@/lib/plan'
import { deleteDeck, getDeck, listDecks, newDeckId, saveDeck } from '@/lib/saved-decks'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const props = defineProps<{ character: string }>()
const route = useRoute()
const router = useRouter()

const charInfo = CHARACTER_MAP[props.character]
const {
  searchQuery,
  typeFilter,
  rarityFilter,
  costFilter,
  effectFilter,
  sortBy,
  showUpgraded,
  characterCards,
  filteredCards,
  availableCosts,
  effectOptions,
  clearFilters,
} = useCards(props.character)
const {
  deckEntries,
  deckSize,
  stats,
  addCard,
  removeCard,
  upgradeOne,
  clearDeck,
  getCount,
  loadDeck,
  exportDeck,
} = useDeck()

const {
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
} = useRelics(props.character)

const view = ref<'cards' | 'relics'>('cards')
const isBlank = computed(() => deckSize.value === 0 && onlyStartingRelic.value)

const shareStatus = ref<'idle' | 'copied'>('idle')
const shareUrl = ref('')
const saveFailed = ref(false)
const deckName = ref('')
const plan = ref(emptyPlan())
const cardTitles = cardsFor(props.character).map((c) => c.title)
const target = computed<EncodedDeck>(() => ({
  entries: deckEntries.value.map(({ card, count }) => ({ title: card.title, count })),
  name: deckName.value.trim(),
  relics: deckRelics.value.map((r) => r.name),
  plan: plan.value,
}))

usePageTitle(() => `${deckName.value.trim() || charInfo?.name} deck builder`)

// The saved deck being edited. Null until a new or shared deck gets its first change.
let deckId: string | null = null
let savedCode = ''
const currentCode = () =>
  isBlank.value ? '' : encodeDeck(exportDeck(), deckName.value, exportRelics(), plan.value)

/** Pick the deck for this URL: a shared one, a saved one, a new one, or else the latest. */
function openFromUrl() {
  const { d, deck: id, new: isNew } = route.query
  const shared = typeof d === 'string' ? decodeDeck(d) : null
  let source: EncodedDeck | null = shared
  deckId = null
  if (!shared && isNew === undefined) {
    const saved =
      typeof id === 'string'
        ? getDeck(id)
        : listDecks().find((deck) => deck.characterId === props.character)
    if (saved?.characterId === props.character) {
      deckId = saved.id
      source = saved
    }
  }
  deckName.value = source?.name ?? ''
  loadDeck(resolveEntries(source?.entries ?? [], props.character).cards)
  loadRelics(source?.relics)
  plan.value = source?.plan ?? emptyPlan()
  savedCode = currentCode()
}
openFromUrl()

watch([deckEntries, deckName, deckRelics, plan], () => {
  shareUrl.value = ''
  const code = currentCode()
  if (code === savedCode) return
  savedCode = code
  if (!code) {
    if (deckId) deleteDeck(deckId)
    return
  }
  // A shared deck becomes a new saved deck, so it never replaces one of your own.
  deckId ??= newDeckId()
  saveFailed.value = !saveDeck({
    id: deckId,
    characterId: props.character,
    name: deckName.value.trim(),
    entries: exportDeck(),
    relics: exportRelics(),
    plan: plan.value,
  })
  // Keep a shared link in the address bar if there's no saved copy to point to.
  if (saveFailed.value) return
  if (route.query.deck !== deckId) router.replace({ query: { deck: deckId } })
})

// Same page, different deck: the browser's back button, or "New deck".
watch(
  () => route.query,
  (query) => {
    if (route.name !== 'deck-builder' || (deckId && query.deck === deckId)) return
    openFromUrl()
  },
)

function clearAll() {
  clearDeck()
  loadRelics()
  plan.value = emptyPlan()
}

function startNewDeck() {
  router.push({ query: { new: '1' } })
}

async function shareDeck() {
  const code = currentCode()
  if (!code) return
  const { href } = router.resolve({
    name: 'custom-deck',
    params: { character: props.character },
    query: { d: code },
  })
  const url = window.location.origin + href
  try {
    await navigator.clipboard.writeText(url)
  } catch {
    shareUrl.value = url
    return
  }
  shareStatus.value = 'copied'
  setTimeout(() => {
    shareStatus.value = 'idle'
  }, 2000)
}

// On small screens the deck opens as a sheet over the cards.
const sheetOpen = ref(false)
const openButton = ref<HTMLButtonElement | null>(null)
const closeButton = ref<HTMLButtonElement | null>(null)
const wideScreen = window.matchMedia('(min-width: 961px)')

async function openSheet() {
  sheetOpen.value = true
  await nextTick()
  closeButton.value?.focus()
}

async function closeSheet() {
  if (!sheetOpen.value) return
  sheetOpen.value = false
  await nextTick()
  openButton.value?.focus()
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') closeSheet()
}

watch(sheetOpen, (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
})

onMounted(() => {
  document.body.classList.add('has-deck-bar')
  window.addEventListener('keydown', onKeydown)
  wideScreen.addEventListener('change', closeSheet)
})
onUnmounted(() => {
  document.body.classList.remove('has-deck-bar')
  document.body.style.overflow = ''
  window.removeEventListener('keydown', onKeydown)
  wideScreen.removeEventListener('change', closeSheet)
})
</script>

<template>
  <div class="page" :style="{ '--c': charInfo?.color }">
    <!-- ===== HERO ===== -->
    <header class="hero" :inert="sheetOpen">
      <div class="hero-glow"></div>
      <div class="hero-inner">
        <RouterLink :to="`/characters/${character}`" class="back-link">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M10 4L6 8l4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
          {{ charInfo?.name }}
        </RouterLink>

        <div class="hero-badge">
          <CharacterIcon :character="character" :size="20" />
          <span>{{ charInfo?.name }}</span>
        </div>
        <h1 class="hero-title">Deck Builder</h1>

        <div class="hero-chips">
          <div class="chip"><span class="chip-val">{{ characterCards.length }}</span><span class="chip-key">Available</span></div>
          <div class="chip"><span class="chip-val">{{ deckSize }}</span><span class="chip-key">In Deck</span></div>
          <div class="chip"><span class="chip-val">{{ deckRelics.length }}</span><span class="chip-key">{{ deckRelics.length === 1 ? 'Relic' : 'Relics' }}</span></div>
        </div>
      </div>
    </header>

    <!-- ===== CONTENT ===== -->
    <div class="content">
      <main class="main" :inert="sheetOpen">
        <div class="view-switch" role="group" aria-label="What to add">
          <button type="button" :aria-pressed="view === 'cards'" @click="view = 'cards'">Cards</button>
          <button type="button" :aria-pressed="view === 'relics'" @click="view = 'relics'">Relics</button>
        </div>
        <RelicPicker
          v-if="view === 'relics'"
          v-model:search="relicSearch"
          v-model:rarity="relicRarity"
          :relics="filteredRelics"
          :has-relic="hasRelic"
          @toggle="toggleRelic"
          @clear="clearRelicFilters"
        />
        <template v-else>
        <CardFilters
          v-model:search="searchQuery"
          v-model:type="typeFilter"
          v-model:rarity="rarityFilter"
          v-model:cost="costFilter"
          v-model:sort="sortBy"
          v-model:upgraded="showUpgraded"
          v-model:effect="effectFilter"
          :effects="effectOptions"
          :costs="availableCosts"
          @clear="clearFilters"
        />
        <CardList
          :cards="filteredCards"
          :get-count="getCount"
          @add="addCard"
          @remove="removeCard"
        />
        </template>
      </main>

      <div v-if="sheetOpen" class="backdrop" @click="closeSheet"></div>
      <div
        class="deck-sheet"
        :class="{ open: sheetOpen }"
        :role="sheetOpen ? 'dialog' : undefined"
        :aria-modal="sheetOpen || undefined"
        :aria-label="sheetOpen ? 'Your deck' : undefined"
      >
        <button ref="closeButton" type="button" class="sheet-close" @click="closeSheet">
          Back to {{ view }}
        </button>
        <DeckPanel
          v-model:plan="plan"
          :character="character"
          :card-titles="cardTitles"
          :target="target"
          :entries="deckEntries"
          :deck-size="deckSize"
          :relics="deckRelics"
          :blank="isBlank"
          :deck-name="deckName"
          :stats="stats"
          :share-status="shareStatus"
          :share-url="shareUrl"
          :save-failed="saveFailed"
          @update:deckName="deckName = $event"
          @add="addCard"
          @remove="removeCard"
          @upgrade="upgradeOne"
          @remove-relic="toggleRelic"
          @clear="clearAll"
          @new="startNewDeck"
          @share="shareDeck"
        />
      </div>
    </div>

    <div class="deck-bar" :inert="sheetOpen">
      <span aria-live="polite">{{ deckSize }} {{ deckSize === 1 ? 'card' : 'cards' }}, {{ deckRelics.length }} {{ deckRelics.length === 1 ? 'relic' : 'relics' }}</span>
      <button ref="openButton" type="button" class="deck-bar-btn" @click="openSheet">
        View deck
      </button>
    </div>
  </div>
</template>

<style scoped>
.page {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 clamp(1rem, 3vw, 2.5rem) 6rem;
}

/* ===== HERO ===== */
.hero {
  position: relative;
  padding: clamp(2rem, 5vw, 4rem) 0 clamp(2.5rem, 5vw, 4rem);
  margin-bottom: 2rem;
  overflow: hidden;
}

.hero::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(
    90deg,
    transparent 0%,
    color-mix(in srgb, var(--c) 35%, transparent) 30%,
    var(--c) 50%,
    color-mix(in srgb, var(--c) 35%, transparent) 70%,
    transparent 100%
  );
}

.hero-glow {
  position: absolute;
  top: -40%;
  left: 50%;
  width: 800px;
  height: 500px;
  transform: translateX(-50%);
  background: radial-gradient(
    ellipse at center,
    color-mix(in srgb, var(--c) 12%, transparent) 0%,
    color-mix(in srgb, var(--c) 4%, transparent) 40%,
    transparent 70%
  );
  pointer-events: none;
  filter: blur(40px);
}

.hero-inner {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  color: var(--color-text-dim);
  text-decoration: none;
  font-size: var(--text-xs);
  font-weight: 500;
  letter-spacing: 0.04em;
  transition: color 0.25s ease;
  width: fit-content;
  margin-bottom: 0.5rem;
}

.back-link:hover {
  color: var(--c);
}

.back-link svg {
  transition: transform 0.25s ease;
}

.back-link:hover svg {
  transform: translateX(-3px);
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--c);
  padding: 0.4rem 1rem 0.4rem 0.6rem;
  border-radius: var(--radius-pill);
  background: color-mix(in srgb, var(--c) 8%, transparent);
  border: 1px solid color-mix(in srgb, var(--c) 18%, transparent);
  width: fit-content;
}

.hero-title {
  font-family: var(--font-display);
  font-size: clamp(2.2rem, 5vw, 4rem);
  font-weight: 700;
  letter-spacing: -0.04em;
  line-height: 1;
  margin: 0.25rem 0 0.5rem;
  background: linear-gradient(
    180deg,
    var(--color-text) 30%,
    color-mix(in srgb, var(--c) 40%, var(--color-text)) 100%
  );
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-chips {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.chip {
  display: flex;
  align-items: baseline;
  gap: 0.35rem;
  padding: 0.4rem 0.9rem;
  border-radius: var(--radius-pill);
  background: rgba(255, 255, 255, 0.025);
  border: 1px solid rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(8px);
}

.chip-val {
  font-family: var(--font-display);
  font-size: var(--text-lg);
  font-weight: 700;
  color: var(--c);
}

.chip-key {
  font-size: 0.55rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--color-text-dim);
}

/* ===== CONTENT GRID ===== */
.content {
  display: grid;
  grid-template-columns: 1fr 300px;
  gap: 2rem;
  align-items: start;
}

.main {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  min-width: 0;
}

@media (max-width: 960px) {
  .content {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .hero-title {
    font-size: var(--text-2xl);
  }
}

/* ===== CARDS / RELICS SWITCH ===== */
.view-switch {
  display: flex;
  gap: 0.25rem;
  width: fit-content;
  padding: 0.25rem;
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: var(--radius-pill);
}

.view-switch button {
  min-height: 2.5rem;
  padding: 0 1.4rem;
  border: 0;
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--color-text-muted);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.view-switch button[aria-pressed='true'] {
  background: #7044d6;
  color: #fff;
}

/* ===== DECK SHEET (small screens) ===== */
.deck-sheet {
  display: contents;
}

.sheet-close,
.deck-bar {
  display: none;
}

@media (max-width: 960px) {
  .page {
    padding-bottom: 5rem;
  }

  .deck-bar {
    position: fixed;
    inset: auto 0 0;
    z-index: 110;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.6rem 1rem calc(0.6rem + env(safe-area-inset-bottom));
    border-top: 1px solid rgba(255, 255, 255, 0.12);
    background: rgba(14, 12, 20, 0.97);
    font-weight: 600;
  }

  .deck-bar-btn,
  .sheet-close {
    min-height: 2.75rem;
    padding: 0 1.2rem;
    border: 0;
    border-radius: var(--radius-pill);
    background: #7044d6;
    color: #fff;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }

  .deck-sheet {
    display: none;
  }

  .deck-sheet.open {
    position: fixed;
    inset: 8vh 0 0;
    z-index: 150;
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding: 1rem 1rem calc(1rem + env(safe-area-inset-bottom));
    overflow-y: auto;
    overscroll-behavior: contain;
    border-radius: 20px 20px 0 0;
    background: var(--color-surface-solid);
  }

  .sheet-close {
    display: block;
    flex-shrink: 0;
  }

  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 140;
    background: rgba(0, 0, 0, 0.7);
  }
}
</style>
