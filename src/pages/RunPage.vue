<script setup lang="ts">
import RelicIcon from '@/components/RelicIcon.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { FEATURED_DECKS } from '@/data/decks'
import { cardsFor, findCard } from '@/lib/card-lookup'
import { CHARACTER_MAP } from '@/lib/constants'
import { encodeDeck } from '@/lib/deck-code'
import { guideTarget } from '@/lib/guides'
import { PRIORITIES, PRIORITY_LABELS } from '@/lib/plan'
import { quickSearch } from '@/lib/quick-search'
import { relicsFor, resolveRelics } from '@/lib/relics'
import { type TargetItem, betterFit, judge, progress, targetItems } from '@/lib/run-match'
import { type Run, type RunResult, changeCount, getRun, saveRun } from '@/lib/runs'
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef } from 'vue'

type Mode = 'overview' | 'reward' | 'relic' | 'remove' | 'upgrade' | 'end'

const props = defineProps<{ runId: string }>()

const run = shallowRef<Run | null>(getRun(props.runId))
const history = shallowRef<Run[]>([])
const saveFailed = ref(false)
const message = ref('')
const mode = ref<Mode>('overview')
const query = ref('')
const offered = ref<string[]>([])
const input = ref<HTMLInputElement | null>(null)

const targetName = computed(
  () => run.value?.target.name || `${CHARACTER_MAP[run.value?.characterId ?? '']?.name ?? ''} deck`,
)
usePageTitle(() => (run.value ? `Run: ${targetName.value}` : 'Run not found'))

const items = computed(() => (run.value ? targetItems(run.value) : []))
const missing = computed(() =>
  PRIORITIES.map((priority) => ({
    priority,
    items: items.value.filter((i) => i.priority === priority && i.have < i.want),
  })).filter((g) => g.items.length),
)
const neededNames = (kind: TargetItem['kind']) =>
  items.value.filter((i) => i.kind === kind && i.have < i.want).map((i) => i.title)

const deckSize = computed(() => run.value?.entries.reduce((sum, e) => sum + e.count, 0) ?? 0)
const deckCards = computed(() =>
  [...(run.value?.entries ?? [])].sort((a, b) => a.title.localeCompare(b.title)),
)
const upgradable = computed(() => deckCards.value.filter((e) => !e.title.endsWith('+')))
const ownRelics = computed(() =>
  run.value ? resolveRelics(run.value.relics, run.value.characterId).relics : [],
)

const cardTitles = run.value ? cardsFor(run.value.characterId).map((c) => c.title) : []
const allRelics = run.value ? relicsFor(run.value.characterId) : []

const cardResults = computed(() => {
  const free = cardTitles.filter((t) => !offered.value.includes(t))
  const needed = neededNames('card').filter((t) => !offered.value.includes(t))
  if (query.value.trim()) return quickSearch(free, query.value, new Set(needed))
  // Before the first card, suggest the ones this build is still missing.
  return offered.value.length ? [] : needed.slice(0, 5)
})
const relicResults = computed(() => {
  const owned = run.value?.relics ?? []
  const names = allRelics.map((r) => r.name).filter((n) => !owned.includes(n))
  const needed = neededNames('relic')
  return query.value.trim() ? quickSearch(names, query.value, new Set(needed)) : needed.slice(0, 5)
})

const suggestion = computed(() => {
  const now = run.value
  if (!now || now.hintSeen || now.result !== 'active') return null
  return betterFit(now, FEATURED_DECKS.map(guideTarget))
})

function label(title: string) {
  const v = judge(items.value, title)
  if (v.kind === 'none') return { text: 'Not in build', detail: '', tone: 'none' }
  if (v.kind === 'replacement') {
    return { text: PRIORITY_LABELS[v.priority], detail: `Replaces ${v.replaces}`, tone: v.priority }
  }
  return {
    text: PRIORITY_LABELS[v.priority],
    detail:
      v.kind === 'enough'
        ? `You have enough (${v.have} of ${v.want})`
        : `You have ${v.have} of ${v.want}`,
    tone: v.kind === 'enough' ? 'none' : v.priority,
  }
}

/** Save a change right away, and remember the old state for Undo. */
function update(change: Partial<Run>, text = '') {
  if (!run.value) return
  history.value = [...history.value, run.value]
  run.value = { ...run.value, ...change }
  saveFailed.value = !saveRun(run.value)
  message.value = text
}

function undo() {
  const previous = history.value[history.value.length - 1]
  if (!previous) return
  history.value = history.value.slice(0, -1)
  run.value = previous
  saveFailed.value = !saveRun(previous)
  message.value = 'Undone'
}

async function open(next: Mode) {
  mode.value = next
  query.value = ''
  offered.value = []
  message.value = ''
  window.scrollTo({ top: 0, behavior: 'instant' })
  await nextTick()
  input.value?.focus()
}

function offer(title: string) {
  offered.value = [...offered.value, title]
  query.value = ''
  // A reward usually has three cards. Then close the phone's keyboard to show the verdicts.
  if (offered.value.length < 3) input.value?.focus()
  else input.value?.blur()
}

function take(title: string) {
  if (!run.value) return
  update({ entries: changeCount(run.value.entries, title, 1) }, `Added ${title}`)
  mode.value = 'overview'
}

function takeRelic(name: string) {
  if (!run.value) return
  update({ relics: [...run.value.relics, name] }, `Added ${name}`)
  mode.value = 'overview'
}

function dropRelic(name: string) {
  if (!run.value) return
  update({ relics: run.value.relics.filter((r) => r !== name) }, `Removed ${name}`)
}

function removeCard(title: string) {
  if (!run.value) return
  update({ entries: changeCount(run.value.entries, title, -1) }, `Removed ${title}`)
  mode.value = 'overview'
}

function upgrade(title: string) {
  if (!run.value) return
  const entries = changeCount(changeCount(run.value.entries, title, -1), `${title}+`, 1)
  update({ entries }, `Upgraded ${title}`)
  mode.value = 'overview'
}

function finish(result: RunResult) {
  update({ result }, result === 'active' ? 'Run reopened' : '')
  mode.value = 'overview'
}

function switchTarget() {
  const target = suggestion.value
  if (target) update({ target, hintSeen: true }, `Now aiming for ${target.name}`)
}

const finalDeckLink = computed(() => ({
  name: 'deck-builder',
  params: { character: run.value?.characterId },
  query: {
    d: encodeDeck(run.value?.entries ?? [], `${targetName.value} run`, run.value?.relics),
    edit: '1',
  },
}))

// Same as the builder: keeps the Ko-fi button away from the bottom bar on phones.
onMounted(() => document.body.classList.add('has-deck-bar'))
onUnmounted(() => document.body.classList.remove('has-deck-bar'))
</script>

<template>
  <div v-if="run" class="page" :style="{ '--c': CHARACTER_MAP[run.characterId]?.color }">
    <header class="head">
      <div>
        <p class="kicker">{{ CHARACTER_MAP[run.characterId]?.name }} run</p>
        <h1 class="title">{{ targetName }}</h1>
      </div>
      <button v-if="run.result === 'active' && mode === 'overview'" type="button" class="btn" @click="open('end')">
        End
      </button>
    </header>

    <div class="progress">
      <template v-for="p in PRIORITIES" :key="p">
        <span v-if="progress(items, p).want" class="tag" :class="p">
          {{ PRIORITY_LABELS[p] }} {{ progress(items, p).have }}/{{ progress(items, p).want }}
        </span>
      </template>
    </div>

    <p class="message" role="status">
      <template v-if="message">{{ message }}</template>
      <button v-if="message && history.length" type="button" class="link" @click="undo">Undo</button>
    </p>
    <p v-if="saveFailed" role="alert" class="warning">
      This browser stopped saving. Your run is lost if you close this page.
    </p>

    <!-- ===== CARD REWARD ===== -->
    <section v-if="mode === 'reward'" class="panel">
      <h2 class="label">Which cards are offered?</h2>
      <input
        ref="input"
        v-model="query"
        type="text"
        class="search"
        placeholder="First letters, like fee"
        aria-label="Search cards"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        enterkeyhint="done"
        @keydown.enter="cardResults[0] && query && offer(cardResults[0])"
      />
      <div class="results">
        <button v-for="t in cardResults" :key="t" type="button" class="btn" @click="offer(t)">{{ t }}</button>
        <p v-if="query.trim() && !cardResults.length" class="dim">No card found.</p>
      </div>
      <ul class="rows">
        <li v-for="t in offered" :key="t" class="row row--offer">
          <div class="row-main">
            <strong>{{ t }}</strong>
            <span class="tag" :class="label(t).tone">{{ label(t).text }}</span>
            <span v-if="label(t).detail" class="dim">{{ label(t).detail }}</span>
            <span class="rules">{{ findCard(t, run.characterId)?.description }}</span>
          </div>
          <div class="row-actions">
            <button type="button" class="btn btn--main" :aria-label="`Take ${t}`" @click="take(t)">Take</button>
            <button type="button" class="btn" :aria-label="`Take ${t}, upgraded`" @click="take(`${t}+`)">Take +</button>
          </div>
        </li>
      </ul>
      <button type="button" class="btn" @click="mode = 'overview'">Skip</button>
    </section>

    <!-- ===== RELIC ===== -->
    <section v-else-if="mode === 'relic'" class="panel">
      <h2 class="label">Which relic did you get?</h2>
      <input
        ref="input"
        v-model="query"
        type="text"
        class="search"
        placeholder="First letters"
        aria-label="Search relics"
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
      />
      <ul class="rows">
        <li v-for="n in relicResults" :key="n" class="row row--offer">
          <div class="row-main">
            <strong>{{ n }}</strong>
            <span class="tag" :class="label(n).tone">{{ label(n).text }}</span>
            <span class="rules">{{ allRelics.find((r) => r.name === n)?.description }}</span>
          </div>
          <button type="button" class="btn btn--main" :aria-label="`Add ${n}`" @click="takeRelic(n)">Add</button>
        </li>
      </ul>
      <p v-if="query.trim() && !relicResults.length" class="dim">No relic found.</p>
      <button type="button" class="btn" @click="mode = 'overview'">Cancel</button>
    </section>

    <!-- ===== REMOVE / UPGRADE ===== -->
    <section v-else-if="mode === 'remove' || mode === 'upgrade'" class="panel">
      <h2 class="label">{{ mode === 'remove' ? 'Remove which card?' : 'Upgrade which card?' }}</h2>
      <div class="results">
        <button
          v-for="e in mode === 'remove' ? deckCards : upgradable"
          :key="e.title"
          type="button"
          class="btn"
          @click="mode === 'remove' ? removeCard(e.title) : upgrade(e.title)"
        >
          {{ e.count }}x {{ e.title }}
        </button>
      </div>
      <button type="button" class="btn" @click="mode = 'overview'">Cancel</button>
    </section>

    <!-- ===== END ===== -->
    <section v-else-if="mode === 'end'" class="panel">
      <h2 class="label">How did it go?</h2>
      <div class="results">
        <button type="button" class="btn btn--main" @click="finish('won')">Won</button>
        <button type="button" class="btn btn--main" @click="finish('lost')">Lost</button>
        <button type="button" class="btn" @click="mode = 'overview'">Keep playing</button>
      </div>
    </section>

    <!-- ===== OVERVIEW ===== -->
    <template v-else>
      <section v-if="run.result !== 'active'" class="panel">
        <h2 class="label">{{ run.result === 'won' ? 'You won' : 'You lost' }}</h2>
        <p class="dim">
          You found {{ progress(items, 'core').have }} of {{ progress(items, 'core').want }} core
          cards and finished with {{ deckSize }} cards.
        </p>
        <div class="results">
          <RouterLink :to="finalDeckLink" class="btn">Open final deck in builder</RouterLink>
          <button type="button" class="btn" @click="finish('active')">Reopen run</button>
        </div>
      </section>

      <section v-if="suggestion" class="panel hint">
        <p>
          Your cards fit <strong>{{ suggestion.name }}</strong> better than {{ targetName }}.
        </p>
        <div class="results">
          <button type="button" class="btn btn--main" @click="switchTarget">Switch</button>
          <button type="button" class="btn" @click="update({ hintSeen: true })">Keep {{ targetName }}</button>
        </div>
      </section>

      <section class="panel">
        <h2 class="label">{{ missing.length ? 'Still needed' : 'You have everything in this build' }}</h2>
        <template v-for="group in missing" :key="group.priority">
          <h3 class="group">{{ PRIORITY_LABELS[group.priority] }}</h3>
          <ul class="rows">
            <li v-for="i in group.items" :key="i.title" class="row">
              <span class="row-main">
                <span>{{ i.title }}</span>
                <span v-if="i.kind === 'relic'" class="dim">Relic</span>
                <span v-if="i.want > 1" class="dim">{{ i.have }} of {{ i.want }}</span>
                <span v-if="i.alternatives.length" class="dim">or {{ i.alternatives.join(' or ') }}</span>
              </span>
              <button
                v-if="run.result === 'active'"
                type="button"
                class="btn btn--round"
                :aria-label="`Add ${i.title}`"
                @click="i.kind === 'card' ? take(i.title) : takeRelic(i.title)"
              >
                +
              </button>
            </li>
          </ul>
        </template>
      </section>

      <details class="panel" :open="run.result !== 'active'">
        <summary class="label">Your deck ({{ deckSize }})</summary>
        <ul class="deck">
          <li v-for="e in deckCards" :key="e.title">{{ e.count }}x {{ e.title }}</li>
        </ul>
        <ul class="deck">
          <li v-for="r in ownRelics" :key="r.name" class="own-relic">
            <RelicIcon :relic="r" /> {{ r.name }}
            <button
              v-if="run.result === 'active'"
              type="button"
              class="link"
              :aria-label="`Remove ${r.name}`"
              @click="dropRelic(r.name)"
            >
              Remove
            </button>
          </li>
        </ul>
      </details>

      <nav v-if="run.result === 'active'" class="bar" aria-label="Log what happened">
        <button type="button" class="btn btn--main" @click="open('reward')">Card reward</button>
        <button type="button" class="btn" @click="open('relic')">Relic</button>
        <button type="button" class="btn" @click="open('remove')">Remove</button>
        <button type="button" class="btn" @click="open('upgrade')">Upgrade</button>
      </nav>
    </template>
  </div>

  <div v-else class="page">
    <h1 class="title">Run not found</h1>
    <p class="dim">Runs are saved in the browser you started them in.</p>
    <RouterLink to="/runs">All runs</RouterLink>
  </div>
</template>

<style scoped>
.page {
  max-width: 640px;
  margin: 0 auto;
  padding: 1rem 1rem 9rem;
}

.head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
}

.kicker {
  margin: 0;
  font-size: 0.85rem;
  color: var(--c);
}

.title {
  font-family: var(--font-display);
  font-size: 1.6rem;
  line-height: 1.2;
  overflow-wrap: anywhere;
}

.progress,
.results {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.progress {
  margin-top: 0.75rem;
}

.tag {
  padding: 0.15rem 0.6rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--radius-pill);
  font-size: 0.8rem;
  font-weight: 600;
}

.tag.core {
  border-color: #f0c75e;
  color: #f0c75e;
}

.tag.optional {
  border-style: dashed;
}

.tag.none {
  color: var(--color-text-dim);
}

.message {
  display: flex;
  gap: 0.75rem;
  align-items: center;
  min-height: 2.5rem;
  margin: 0;
  font-size: 0.9rem;
}

.link {
  min-height: 2.5rem;
  padding: 0 0.25rem;
  border: 0;
  background: none;
  color: var(--color-accent-hover);
  font: inherit;
  text-decoration: underline;
  cursor: pointer;
}

.warning {
  margin: 0 0 0.75rem;
  color: #fb7185;
}

.panel {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1rem;
  padding: 1rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg, 16px);
  background: var(--color-surface-solid);
}

details.panel {
  display: block;
}

.hint {
  border-color: #f0c75e;
}

.hint p {
  margin: 0;
}

.label {
  margin: 0;
  font-family: var(--font-display);
  font-size: 1.05rem;
  font-weight: 600;
}

summary.label {
  cursor: pointer;
}

.group {
  margin: 0.25rem 0 -0.35rem;
  font-size: 0.85rem;
  color: var(--color-text-muted);
}

.search {
  width: 100%;
  min-height: 3rem;
  padding: 0 1rem;
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: var(--radius-md);
  background: #050407;
  color: var(--color-text);
  /* Below 16px, iPhones zoom in on the field. */
  font-size: 1.1rem;
}

.rows,
.deck {
  list-style: none;
}

.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.35rem 0;
  border-top: 1px solid var(--color-border);
}

.row--offer {
  padding: 0.75rem 0;
}

.row-main {
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.2rem 0.6rem;
  min-width: 0;
}

.row-actions {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.rules {
  flex-basis: 100%;
  font-size: 0.85rem;
  line-height: 1.4;
  color: var(--color-text-muted);
}

.dim {
  margin: 0;
  font-size: 0.85rem;
  color: var(--color-text-muted);
}

.deck {
  margin-top: 0.75rem;
  columns: 2;
  font-size: 0.9rem;
  line-height: 1.8;
}

.own-relic {
  --relic-size: 22px;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  break-inside: avoid;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 2.75rem;
  padding: 0 1rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--radius-pill);
  background: #15131d;
  color: var(--color-text);
  font: inherit;
  font-size: 0.95rem;
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
}

.btn:hover {
  border-color: rgba(255, 255, 255, 0.45);
}

.btn--main {
  border-color: transparent;
  background: #7044d6;
  color: #fff;
}

.btn--round {
  width: 2.75rem;
  padding: 0;
  font-size: 1.3rem;
}

.bar {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 110;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
  max-width: 640px;
  margin: 0 auto;
  padding: 0.6rem 1rem calc(0.6rem + env(safe-area-inset-bottom));
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(14, 12, 20, 0.98);
}

.bar .btn--main {
  grid-column: 1 / -1;
}
</style>
