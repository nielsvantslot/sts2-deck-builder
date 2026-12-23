<script setup lang="ts">
import CharacterIcon from '@/components/CharacterIcon.vue'
import { usePageTitle } from '@/composables/usePageTitle'
import { CHARACTER_MAP } from '@/lib/constants'
import { progress, targetItems } from '@/lib/run-match'
import { type Run, deleteRun, listRuns } from '@/lib/runs'
import { computed, ref } from 'vue'

usePageTitle(() => 'Runs')

const runs = ref(listRuns())
const confirming = ref('')
const groups = computed(() =>
  [
    { title: 'In progress', runs: runs.value.filter((r) => r.result === 'active') },
    { title: 'Finished', runs: runs.value.filter((r) => r.result !== 'active') },
  ].filter((g) => g.runs.length),
)

const name = (run: Run) =>
  run.target.name || `${CHARACTER_MAP[run.characterId]?.name ?? 'Unknown'} deck`

function summary(run: Run) {
  const core = progress(targetItems(run), 'core')
  const size = run.entries.reduce((sum, e) => sum + e.count, 0)
  return [
    run.result === 'won' ? 'Won' : run.result === 'lost' ? 'Lost' : '',
    core.want ? `core ${core.have}/${core.want}` : '',
    `${size} cards`,
    new Date(run.updatedAt).toLocaleDateString(),
  ]
    .filter(Boolean)
    .join(', ')
}

function remove(run: Run) {
  if (confirming.value !== run.id) {
    confirming.value = run.id
    return
  }
  deleteRun(run.id)
  confirming.value = ''
  runs.value = listRuns()
}
</script>

<template>
  <div class="page">
    <h1 class="title">Runs</h1>
    <p class="note">
      Keep a run open while you play and see which cards your build still needs. Runs are saved in
      this browser only.
    </p>

    <section v-for="group in groups" :key="group.title">
      <h2 class="subtitle">{{ group.title }}</h2>
      <ul class="list">
        <li v-for="run in group.runs" :key="run.id" class="run" :style="{ '--c': CHARACTER_MAP[run.characterId]?.color }">
          <CharacterIcon :character="run.characterId" :size="24" />
          <RouterLink class="run-link" :to="{ name: 'run', params: { runId: run.id } }">
            <strong>{{ name(run) }}</strong>
            <span>{{ summary(run) }}</span>
          </RouterLink>
          <button
            type="button"
            class="btn"
            :aria-label="confirming === run.id ? `Confirm deleting ${name(run)}` : `Delete ${name(run)}`"
            @click="remove(run)"
            @blur="confirming = ''"
          >
            {{ confirming === run.id ? 'Confirm?' : 'Delete' }}
          </button>
        </li>
      </ul>
    </section>
    <p v-if="!runs.length">
      No runs yet. Pick a character on the <RouterLink to="/">home page</RouterLink>, open a guide
      and choose Start run. You can also start one from
      <RouterLink to="/my-decks">your own decks</RouterLink>.
    </p>
  </div>
</template>

<style scoped>
.page {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem 1rem 6rem;
}

.page a:not(.run-link) {
  color: var(--color-accent-hover);
}

.title {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
}

.subtitle {
  margin: 1.5rem 0 0.75rem;
  font-family: var(--font-display);
  font-size: var(--text-lg);
}

.note {
  margin: 0.5rem 0 1.5rem;
  color: var(--color-text-muted);
}

.list {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  list-style: none;
}

.run {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-md);
  background: var(--color-surface-solid);
  color: var(--c);
}

.run-link {
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  color: var(--color-text);
  text-decoration: none;
  overflow-wrap: anywhere;
}

.run-link:hover strong {
  text-decoration: underline;
}

.run-link span {
  font-size: 0.8rem;
  color: var(--color-text-muted);
}

.btn {
  min-height: 2.5rem;
  padding: 0 0.9rem;
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: var(--radius-pill);
  background: transparent;
  color: var(--color-text);
  font: inherit;
  font-size: 0.85rem;
  cursor: pointer;
}

.btn:hover {
  border-color: #f43f5e;
}
</style>
