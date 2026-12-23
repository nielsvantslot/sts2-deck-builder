<script setup lang="ts">
import PriorityButton from '@/components/PriorityButton.vue'
import {
  MAX_ALTERNATIVES,
  type Plan,
  baseTitle,
  priorityOf,
  setAlternatives,
  setPriority,
} from '@/lib/plan'
import { quickSearch } from '@/lib/quick-search'
import { computed, nextTick, ref } from 'vue'

const props = defineProps<{ title: string; cardTitles: string[] }>()
const plan = defineModel<Plan>({ required: true })

const alternatives = computed(() => plan.value.alternatives[baseTitle(props.title)] ?? [])
const adding = ref(false)
const query = ref('')
const input = ref<HTMLInputElement | null>(null)
const results = computed(() =>
  quickSearch(
    props.cardTitles.filter((t) => t !== baseTitle(props.title) && !alternatives.value.includes(t)),
    query.value,
  ),
)

async function open() {
  adding.value = true
  await nextTick()
  input.value?.focus()
}

function close() {
  adding.value = false
  query.value = ''
}

function add(title: string) {
  plan.value = setAlternatives(plan.value, props.title, [...alternatives.value, title])
  close()
}

function remove(title: string) {
  plan.value = setAlternatives(
    plan.value,
    props.title,
    alternatives.value.filter((t) => t !== title),
  )
}
</script>

<template>
  <div class="entry-plan">
    <PriorityButton
      :name="title"
      :priority="priorityOf(plan, title)"
      @change="plan = setPriority(plan, title, $event)"
    />
    <button
      v-for="alt in alternatives"
      :key="alt"
      type="button"
      class="alt"
      :aria-label="`Remove replacement ${alt}`"
      @click="remove(alt)"
    >
      or {{ alt }} &times;
    </button>
    <button
      v-if="!adding && alternatives.length < MAX_ALTERNATIVES"
      type="button"
      class="alt alt--add"
      :aria-label="`Add a replacement for ${title}`"
      @click="open"
    >
      + replacement
    </button>
    <div v-if="adding" class="alt-search">
      <input
        ref="input"
        v-model="query"
        type="text"
        placeholder="Which card?"
        :aria-label="`Replacement for ${title}`"
        @keydown.esc.stop="close"
        @keydown.enter="results[0] && add(results[0])"
      />
      <button type="button" class="alt" @click="close">Cancel</button>
      <button v-for="r in results" :key="r" type="button" class="alt" @click="add(r)">
        {{ r }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.entry-plan,
.alt-search {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
}

.entry-plan {
  padding: 0 0.5rem 0.5rem 0.9rem;
}

.alt-search {
  width: 100%;
}

.alt-search input {
  flex: 1 1 120px;
  min-width: 0;
  min-height: 2.25rem;
  padding: 0 0.75rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--radius-md);
  background: #0c0b12;
  color: var(--color-text);
  /* Below 16px, iPhones zoom in on the field. */
  font-size: 16px;
}

.alt {
  min-height: 1.6rem;
  padding: 0 0.6rem;
  border: 0;
  border-radius: var(--radius-pill);
  background: rgba(255, 255, 255, 0.07);
  color: var(--color-text);
  font: inherit;
  font-size: 0.7rem;
  cursor: pointer;
}

.alt--add {
  background: none;
  color: var(--color-text-muted);
}

.alt:hover {
  background: rgba(255, 255, 255, 0.14);
}

@media (hover: none) {
  .alt {
    min-height: 2.25rem;
    padding: 0 0.8rem;
  }
}
</style>
